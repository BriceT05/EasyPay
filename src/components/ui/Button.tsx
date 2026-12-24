import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-primary text-on-primary can-hover:hover:brightness-110',
  secondary: 'border border-border-strong can-hover:hover:bg-hover',
  ghost: 'text-text-muted can-hover:hover:bg-hover',
  danger: 'bg-danger text-bg can-hover:hover:brightness-110',
};

type ButtonProps = ComponentProps<'button'> & { variant?: keyof typeof variants };

const buttonClass = (variant: keyof typeof variants, className: string) =>
  `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4.5 font-semibold transition-[transform,background-color,filter] duration-press ease-out active:scale-97 disabled:pointer-events-none disabled:opacity-45 ${variants[variant]} ${className}`;

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return <button type="button" {...props} className={buttonClass(variant, className)} />;
}

/** Lien vers un autre site, ouvert dans un nouvel onglet et présenté comme un bouton. */
export function ExternalLink({ className = '', ...props }: ComponentProps<'a'>) {
  return (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass('secondary', className)}
    />
  );
}

export function IconButton({ className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className={`grid size-11 shrink-0 place-items-center rounded-md text-text-muted transition-[transform,background-color] duration-press ease-out active:scale-97 can-hover:hover:bg-hover ${className}`}
    />
  );
}
