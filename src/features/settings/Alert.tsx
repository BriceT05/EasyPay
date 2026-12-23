import type { ReactNode } from 'react';

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="wrap-anywhere mb-5 rounded-lg bg-danger-soft px-4 py-3.5 text-danger"
    >
      {children}
    </p>
  );
}
