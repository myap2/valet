import type { ReactNode } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  [key: string]: unknown;
};

export function FormField({ id, label, help, error, required, children }: FormFieldProps) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}{required ? <span aria-hidden="true"> *</span> : null}</label>
      {help ? <p id={`${id}-help`} className="form-field__help">{help}</p> : null}
      {children}
      <p id={`${id}-error`} className="form-field__error" aria-live="polite">{error ?? "\u00a0"}</p>
    </div>
  );
}
