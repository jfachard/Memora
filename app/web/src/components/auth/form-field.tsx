import type { ReactNode } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div className="memora-field">
      <label className="memora-label" htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="memora-field-error">{error}</p> : null}
    </div>
  );
}
