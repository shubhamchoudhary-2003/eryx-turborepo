import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'on-ink';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  'on-ink': 'btn-on-ink',
};

type CommonProps = {
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

function classes(variant: ButtonVariant, className?: string): string {
  return `btn ${VARIANT[variant]} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`.trim();
}

export function Button({
  variant = 'primary',
  arrow,
  className,
  children,
  type = 'button',
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, className)} {...rest}>
      {children}
      {arrow && <span aria-hidden>→</span>}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = 'primary',
  arrow,
  className,
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={classes(variant, className)}>
      {children}
      {arrow && <span aria-hidden>→</span>}
    </Link>
  );
}
