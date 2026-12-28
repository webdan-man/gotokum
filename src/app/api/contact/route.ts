import { NextResponse } from "next/server";
import {
  contactHoneypotField,
  contactLimits,
  validateContactInput,
  type ContactFieldErrors,
} from "@/config/contact";
import { isLocale } from "@/i18n/config";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const rawHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const host = rawHost?.split(",")[0]?.trim().toLowerCase();
  if (!host) {
    return false;
  }

  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();
}

function sanitizeMultiline(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

function buildTelegramMessage(input: {
  name: string;
  reach: string;
  task: string;
  locale: "uk" | "en";
}): string {
  return [
    "GO TO KUM — нова заявка з сайту",
    "",
    `Мова: ${input.locale.toUpperCase()}`,
    `Ім’я: ${sanitizeSingleLine(input.name)}`,
    `Контакт: ${sanitizeSingleLine(input.reach)}`,
    "",
    "Завдання:",
    sanitizeMultiline(input.task),
  ].join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasFieldErrors(errors: ContactFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: "forbidden" }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  const mediaType = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (mediaType !== "application/json") {
    return jsonResponse({ ok: false, error: "unsupported_media_type" }, 415);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const trimmedLength = contentLength.trim();
    const parsedLength = Number(trimmedLength);
    if (
      trimmedLength === "" ||
      !Number.isFinite(parsedLength) ||
      parsedLength < 0
    ) {
      return jsonResponse({ ok: false, error: "invalid_request" }, 400);
    }
    if (parsedLength > contactLimits.maxBodyBytes) {
      return jsonResponse({ ok: false, error: "payload_too_large" }, 413);
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }

  if (Buffer.byteLength(rawBody, "utf8") > contactLimits.maxBodyBytes) {
    return jsonResponse({ ok: false, error: "payload_too_large" }, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  }

  if (!isRecord(parsed)) {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }

  const { name, reach, task, locale } = parsed;
  const honeypot = parsed[contactHoneypotField];

  if (
    typeof name !== "string" ||
    typeof reach !== "string" ||
    typeof task !== "string" ||
    (honeypot !== undefined && typeof honeypot !== "string") ||
    (locale !== undefined && typeof locale !== "string")
  ) {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }

  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }

  const fieldErrors = validateContactInput({ name, reach, task });
  if (hasFieldErrors(fieldErrors)) {
    return jsonResponse(
      { ok: false, error: "validation_error", fieldErrors },
      400,
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    console.error("[contact] missing_config");
    return jsonResponse({ ok: false, error: "server_error" }, 500);
  }

  const normalizedLocale: "uk" | "en" =
    typeof locale === "string" && isLocale(locale) ? locale : "uk";

  const text = buildTelegramMessage({
    name,
    reach,
    task,
    locale: normalizedLocale,
  });

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          link_preview_options: { is_disabled: true },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    const result: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      console.error(`[contact] telegram_http_error status=${response.status}`);
      return jsonResponse({ ok: false, error: "delivery_failed" }, 502);
    }

    if (!isRecord(result) || result.ok !== true) {
      console.error(
        `[contact] telegram_invalid_response status=${response.status}`,
      );
      return jsonResponse({ ok: false, error: "delivery_failed" }, 502);
    }

    return jsonResponse({ ok: true }, 200);
  } catch (error) {
    const category =
      error instanceof Error && error.name === "TimeoutError"
        ? "telegram_timeout"
        : "telegram_network_error";
    console.error(`[contact] ${category}`);
    return jsonResponse({ ok: false, error: "delivery_failed" }, 502);
  }
}
