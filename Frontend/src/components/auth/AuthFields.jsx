import { useId, useState } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-line bg-canvas py-3.5 pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:cursor-not-allowed disabled:opacity-50";

export function AuthInput({
  label,
  icon,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
  required = true,
}) {
  const id = useId();

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-ink"
      >
        {label}
      </label>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        >
          {icon}
        </div>

        <input
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          className={inputClass}
        />
      </div>
    </div>
  );
}

export function PasswordInput({
  label = "Password",
  name = "password",
  value,
  onChange,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  disabled,
  error,
}) {
  const id = useId();

  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-ink"
      >
        {label}
      </label>

      <div className="relative">

        <LockKeyhole
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          className={`${inputClass} pr-12 ${
            error ? "border-red-500" : ""
          }`}
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((previous) => !previous)}
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          aria-pressed={visible}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition hover:text-brand disabled:opacity-50"
        >
          {visible ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>

      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}