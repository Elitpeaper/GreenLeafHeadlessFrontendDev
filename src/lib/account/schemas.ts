/**
 * Form / adapter validation (zod/mini, K-376). Shared by the screens and by every adapter (a backend adapter reuses them).
 * Error "messages" are CODES, mapped to ui-text `auth.error.field.<code>` by the screens: required, email, short, long,
 * name, phone, mismatch, same-as-email, nospace.
 */
import * as z from "zod/mini";
import { FORUM_LIMITS } from "../forum/types.ts";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s'’.-]*$/u;
const DISPLAY_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u;
const PHONE_RE = /^\+?[0-9 ()-]{10,18}$/;

const req = (max = 120) => z.string().check(z.trim(), z.minLength(1, "required"), z.maxLength(max, "long"));

export const emailSchema = z.string().check(z.trim(), z.minLength(1, "required"), z.maxLength(254, "long"), z.regex(EMAIL_RE, "email"));
export const passwordSchema = z.string().check(z.minLength(1, "required"), z.minLength(8, "short"), z.maxLength(128, "long"));
export const nameSchema = req(60).check(z.regex(NAME_RE, "name"));
export const displayNameSchema = z.string().check(z.trim(), z.minLength(1, "required"), z.minLength(3, "short"), z.maxLength(24, "long"), z.regex(DISPLAY_RE, "name"));
export const phoneSchema = z.string().check(z.trim(), z.regex(PHONE_RE, "phone"));

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  displayName: displayNameSchema,
});

export const signInSchema = z.object({ email: emailSchema, password: z.string().check(z.minLength(1, "required"), z.maxLength(128, "long")) });
export const resetSchema = z.object({ password: passwordSchema });

export const profileSchema = z.partial(
  z.object({ firstName: nameSchema, lastName: nameSchema, displayName: displayNameSchema, phone: phoneSchema }),
);

export const addressSchema = z.object({
  label: req(30),
  fullName: req(80),
  phone: phoneSchema,
  province: req(40),
  district: req(60),
  line1: req(160),
});

export const greenleafNoSchema = z.string().check(z.trim(), z.regex(/^[0-9A-Za-z-]{4,20}$/, "required"));

export const topicSchema = z.object({
  title: z.string().check(z.trim(), z.minLength(FORUM_LIMITS.titleMin, "short"), z.maxLength(FORUM_LIMITS.titleMax, "long")),
  body: z.string().check(z.trim(), z.minLength(FORUM_LIMITS.bodyMin, "short"), z.maxLength(FORUM_LIMITS.bodyMax, "long")),
});
export const replySchema = z.object({
  body: z.string().check(z.trim(), z.minLength(FORUM_LIMITS.replyMin, "short"), z.maxLength(FORUM_LIMITS.replyMax, "long")),
});

export type FieldErrors = Record<string, string>;
export type Validated<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

/** Validates and returns the first error code per field. `value` holds the trimmed/parsed result. */
export function validate<S extends z.ZodMiniType>(schema: S, input: unknown): Validated<z.output<S>> {
  const r = z.safeParse(schema, input);
  if (r.success) return { ok: true, value: r.data };
  const errors: FieldErrors = {};
  for (const issue of r.error.issues) {
    const field = String(issue.path[0] ?? "_");
    if (!(field in errors)) errors[field] = issue.message;
  }
  return { ok: false, errors };
}

/** Cross-field rule NIST-style: only length plus "not your e-mail" (no composition rules). */
export function passwordMatchesEmail(password: string, email: string): boolean {
  return password.trim().toLowerCase() === email.trim().toLowerCase();
}

/** Normalised e-mail key (ASCII e-mails: plain lowercase, not locale lowercase, so "I" never becomes dotless). */
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();
