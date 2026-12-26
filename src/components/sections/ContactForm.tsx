"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Dictionary } from "@/i18n/dictionaries";

type ContactFormProps = {
  dictionary: Dictionary["contact"];
};

type FieldName = "name" | "reach" | "task";

export function ContactForm({ dictionary }: ContactFormProps) {
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [unavailable, setUnavailable] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const nextErrors: Partial<Record<FieldName, string>> = {};

    (["name", "reach", "task"] as const).forEach((field) => {
      const value = String(data.get(field) ?? "").trim();
      if (!value) {
        nextErrors[field] = dictionary.required;
      }
    });

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setUnavailable(false);
      return;
    }

    setUnavailable(true);
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <h3>{dictionary.formTitle}</h3>
      <div className="contact-form-row">
        <label>
          {dictionary.nameLabel}
          <input
            name="name"
            type="text"
            autoComplete="name"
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
      <Button variant="submit" type="submit">
        {dictionary.submit}
      </Button>
      {unavailable ? (
        <p className="form-status" role="status">
          {dictionary.formUnavailable}
        </p>
      ) : null}
    </form>
  );
}
