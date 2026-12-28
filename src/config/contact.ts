/**
 * Keep contact integration values and shared form validation here.
 */
export const contactConfig = {
  email: "go.to.kum.web.service@gmail.com",
  telegramUrl: "https://t.me/gotokum_support",
  formEndpoint: "/api/contact",
};

export const contactHoneypotField = "contact_ref";

export const contactLimits = {
  nameMax: 100,
  reachMax: 120,
  taskMax: 2000,
  maxBodyBytes: 16_384,
} as const;

export type ContactFieldName = "name" | "reach" | "task";

export type ContactFieldErrorCode = "required" | "invalid_reach" | "too_long";

export type ContactFieldErrors = Partial<
  Record<ContactFieldName, ContactFieldErrorCode>
>;

export type ContactFormValues = Record<ContactFieldName, string>;

const EMAIL_LOCAL_PART_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const EMAIL_DOMAIN_LABEL_PATTERN =
  /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const EMAIL_TLD_PATTERN = /^(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]{2,})$/i;
const TELEGRAM_PATTERN =
  /^(?:@|(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/)?[a-zA-Z][a-zA-Z0-9_]{3,31}\/?$/i;

function isValidEmail(value: string): boolean {
  if (/^mailto:/i.test(value)) {
    return false;
  }

  const parts = value.split("@");
  if (parts.length !== 2) {
    return false;
  }

  const [local, domain] = parts;
  if (
    !local ||
    local.length > 64 ||
    !domain ||
    !EMAIL_LOCAL_PART_PATTERN.test(local)
  ) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return false;
  }

  const tld = labels[labels.length - 1];
  return (
    labels.every((label) => EMAIL_DOMAIN_LABEL_PATTERN.test(label)) &&
    EMAIL_TLD_PATTERN.test(tld)
  );
}

export function isValidContactReach(value: string): boolean {
  const trimmed = value.trim();
  const atIndex = trimmed.indexOf("@");

  // Treat values containing '@' after the first character (or multiple '@') as emails.
  if (atIndex > 0 || (atIndex === 0 && trimmed.indexOf("@", 1) !== -1)) {
    return isValidEmail(trimmed);
  }

  return TELEGRAM_PATTERN.test(trimmed);
}

export function validateContactInput(
  values: ContactFormValues,
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "required";
  } else if (name.length > contactLimits.nameMax) {
    errors.name = "too_long";
  }

  const reach = values.reach.trim();
  if (!reach) {
    errors.reach = "required";
  } else if (reach.length > contactLimits.reachMax) {
    errors.reach = "too_long";
  } else if (!isValidContactReach(reach)) {
    errors.reach = "invalid_reach";
  }

  const task = values.task.trim();
  if (!task) {
    errors.task = "required";
  } else if (task.length > contactLimits.taskMax) {
    errors.task = "too_long";
  }

  return errors;
}
