"use client";

import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  contactConfig,
  contactHoneypotField,
  contactLimits,
  validateContactInput,
  type ContactFieldErrorCode,
  type ContactFieldErrors,
  type ContactFieldName,
} from "@/config/contact";
import type { Dictionary } from "@/i18n/dictionaries";

type ContactFormProps = {
  dictionary: Dictionary["contact"];
};

type SubmitStatus = "idle" | "submitting" | "success" | "error";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

const honeypotStyle: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

function mapFieldErrors(
  fieldErrors: ContactFieldErrors,
  dictionary: Dictionary["contact"],
): Partial<Record<ContactFieldName, string>> {
  const mapped: Partial<Record<ContactFieldName, string>> = {};
  const messages: Record<ContactFieldErrorCode, string> = {
    required: dictionary.required,
    invalid_reach: dictionary.invalidReach,
    too_long: dictionary.tooLong,
  };

  (["name", "reach", "task"] as const).forEach((field) => {
    const code = fieldErrors[field];
    if (typeof code === "string" && Object.hasOwn(messages, code)) {
      mapped[field] = messages[code];
    }
  });

  return mapped;
}

function isFieldErrorsRecord(value: unknown): value is ContactFieldErrors {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function ContactForm({ dictionary }: ContactFormProps) {
  const [errors, setErrors] = useState<Partial<Record<ContactFieldName, string>>>(
    {},
  );
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const submittingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      reach: String(data.get("reach") ?? ""),
      task: String(data.get("task") ?? ""),
    };
    const honeypot = String(data.get(contactHoneypotField) ?? "");

    const clientErrors = validateContactInput(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(mapFieldErrors(clientErrors, dictionary));
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("submitting");
    submittingRef.current = true;

    const locale = document.documentElement.lang === "en" ? "en" : "uk";

    try {
      const response = await fetch(contactConfig.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          reach: values.reach.trim(),
          task: values.task.trim(),
          locale,
          [contactHoneypotField]: honeypot,
        }),
      });

      const body: unknown = await response.json().catch(() => null);
      const isOk =
        response.ok &&
        typeof body === "object" &&
        body !== null &&
        "ok" in body &&
        body.ok === true;

      if (isOk) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: "contact_form_submit",
          locale,
        });
        form.reset();
        setErrors({});
        setStatus("success");
        return;
      }

      if (
        response.status === 400 &&
        typeof body === "object" &&
        body !== null &&
        "fieldErrors" in body &&
        isFieldErrorsRecord(body.fieldErrors)
      ) {
        const mappedServerErrors = mapFieldErrors(body.fieldErrors, dictionary);
        if (Object.keys(mappedServerErrors).length > 0) {
          setErrors(mappedServerErrors);
          setStatus("idle");
          return;
        }
      }

      setStatus("error");
    } catch {
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  const isSubmitting = status === "submitting";

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
    >
      <h3>{dictionary.formTitle}</h3>
      <div aria-hidden="true" style={honeypotStyle}>
        <input
          name={contactHoneypotField}
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          data-1p-ignore="true"
          data-lpignore="true"
          defaultValue=""
        />
      </div>
      <div className="contact-form-row">
        <label>
          {dictionary.nameLabel}
          <input
            name="name"
            type="text"
            autoComplete="name"
            maxLength={contactLimits.nameMax}
            placeholder={dictionary.namePlaceholder}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
          {errors.name ? (
            <span id="contact-name-error" className="field-error">
              {errors.name}
            </span>
          ) : null}
        </label>
        <label>
          {dictionary.reachLabel}
          <input
            name="reach"
            type="text"
            autoComplete="off"
            maxLength={contactLimits.reachMax}
            placeholder={dictionary.reachPlaceholder}
            aria-invalid={Boolean(errors.reach)}
            aria-describedby={errors.reach ? "contact-reach-error" : undefined}
          />
          {errors.reach ? (
            <span id="contact-reach-error" className="field-error">
              {errors.reach}
            </span>
          ) : null}
        </label>
      </div>
      <label>
        {dictionary.taskLabel}
        <textarea
          name="task"
          rows={3}
          maxLength={contactLimits.taskMax}
          placeholder={dictionary.taskPlaceholder}
          aria-invalid={Boolean(errors.task)}
          aria-describedby={errors.task ? "contact-task-error" : undefined}
        />
        {errors.task ? (
          <span id="contact-task-error" className="field-error">
            {errors.task}
          </span>
        ) : null}
      </label>
      <Button
        variant="submit"
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        style={isSubmitting ? { opacity: 0.7, cursor: "not-allowed" } : undefined}
      >
        {isSubmitting ? dictionary.sending : dictionary.submit}
      </Button>
      {status === "success" ? (
        <p className="form-status" role="status">
          {dictionary.success}
        </p>
      ) : null}
      {status === "error" ? (
        <p className="form-status" role="alert">
          {dictionary.error}
        </p>
      ) : null}
    </form>
  );
}
