import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium shadow-lg inline-flex items-center gap-2 toast-enter max-w-[calc(100vw-2rem)]"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        color: 'var(--ink)',
        borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))',
        boxShadow: 'var(--shadow-lg)',
        marginBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <CheckCircle2 className="size-4 shrink-0" style={{ color: 'var(--accent)' }} strokeWidth={2} aria-hidden="true" />
      <span className="truncate">{message}</span>
    </div>
  );
}
