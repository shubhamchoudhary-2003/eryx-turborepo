import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

export const controlClass =
  'w-full bg-card border border-line px-4 py-3.5 text-[16px] sm:text-[15px] text-body placeholder:text-muted-2 transition-colors hover:border-line-strong focus:outline-none focus:border-ink';

export function Field({
  id,
  label,
  required,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="t-eyebrow text-[11px]">
        {label}
        {required && (
          <span className="ml-1 text-accent" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="t-small m-0 text-muted">{hint}</p>}
    </div>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClass} ${className || ''}`.trim()} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={`${controlClass} min-h-[140px] resize-y ${className || ''}`.trim()} {...rest} />
  );
}
