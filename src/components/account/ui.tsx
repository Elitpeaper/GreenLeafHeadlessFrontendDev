"use client";

/**
 * Shared form + surface primitives of the account and forum screens (G-030). Visible labels on every field, errors tied
 * with aria-describedby + aria-invalid, the first invalid field takes focus after a failed submit (K-370 §9).
 */
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Check, CircleAlert, Eye, EyeOff } from "@/components/ui/lucide";
import { useT } from "@/lib/ui-text/client";

export const card = "rounded-tile bg-surface p-5 shadow-xs ring-1 ring-line sm:p-7";
export const btnPrimary =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-pill bg-green-700 px-6 font-medium text-white shadow-button transition-[color,background-color,box-shadow,opacity] duration-250 hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60";
export const btnGhost =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-pill px-5 font-medium text-green-800 ring-1 ring-line-strong transition-[color,background-color,box-shadow,opacity] duration-250 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-60";
export const btnDanger =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-pill bg-danger px-6 font-medium text-white transition-[opacity,box-shadow] duration-250 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";
export const inputCls =
  "mt-1.5 block min-h-control w-full rounded-md bg-surface px-4 text-ink ring-1 ring-line-strong transition-shadow duration-250 placeholder:text-ink-muted focus:ring-2 focus:ring-green-700 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger";

/** Field error code -> copy (`auth.error.field.<code>`), or the raw message when it is not a code. */
export function useFieldError() {
  const { t } = useT();
  return (code: string | undefined) => (code ? t(`auth.error.field.${code}`) : undefined);
}

/** Moves focus to the first field flagged aria-invalid (call after state has rendered). */
export function focusFirstInvalid(form: HTMLElement | null) {
  requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  /** Extra node under the error (links such as "Giriş yap"). */
  extra?: ReactNode;
}

export function Field({ label, value, onChange, error, hint, extra, className = "", type = "text", ...rest }: FieldProps) {
  const id = useId();
  const { t } = useT();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error ? `${id}-e` : null, hint ? `${id}-h` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && shown ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${inputCls} ${isPassword ? "pr-14" : ""}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            aria-pressed={shown}
            aria-label={t(shown ? "auth.password.hide" : "auth.password.show")}
            onClick={() => setShown((s) => !s)}
            className="absolute right-1 top-1.5 grid size-11 place-items-center rounded-full text-ink-muted transition-colors duration-250 hover:text-green-800"
          >
            {shown ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-h`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="mt-1 flex items-start gap-1.5 text-sm text-danger">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {error && extra}
    </div>
  );
}

export function TextArea({ label, value, onChange, error, hint, rows = 6, maxLength, name }: { label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string; rows?: number; maxLength?: number; name?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
        className={`${inputCls} min-h-32 py-3 leading-relaxed`}
      />
      {hint && !error && (
        <p id={`${id}-h`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="mt-1 flex items-start gap-1.5 text-sm text-danger">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export function SelectField({ label, value, onChange, children, error, name }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode; error?: string; name?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <select id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} className={inputCls}>
        {children}
      </select>
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function CheckField({ checked, onChange, children, error, name }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string; name?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex min-h-tap-min cursor-pointer gap-3 text-sm text-ink">
        <span className="relative mt-0.5 shrink-0">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-e` : undefined}
            className="peer size-6 cursor-pointer appearance-none rounded-md bg-surface ring-1 ring-line-strong transition-colors duration-250 checked:bg-green-700 checked:ring-green-700 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger"
          />
          <Check size={16} className="pointer-events-none absolute left-1 top-1 hidden text-white peer-checked:block" />
        </span>
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-e`} className="ml-9 flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert size={16} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Form-level error / success strip (screen readers hear it: role alert / status). */
export function Notice({ tone, children }: { tone: "error" | "success" | "info"; children: ReactNode }) {
  const styles = { error: "bg-danger-50 text-danger ring-danger/30", success: "bg-green-50 text-green-800 ring-green-100", info: "bg-blue-50 text-blue-800 ring-blue-100" }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-md p-3 text-sm ring-1 ${styles}`}>
      {tone === "error" ? <CircleAlert size={18} className="mt-0.5 shrink-0" /> : <Check size={18} className="mt-0.5 shrink-0" />}
      <span>{children}</span>
    </p>
  );
}

export function Skeleton({ className = "h-40" }: { className?: string }) {
  return <div aria-busy="true" className={`animate-pulse rounded-tile bg-surface-muted ${className}`} />;
}
