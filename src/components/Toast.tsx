import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const tone = toast.tone ?? 'success';
  const Icon =
    tone === 'error'
      ? AlertCircle
      : tone === 'info'
        ? Info
        : CheckCircle2;

  const toneClasses =
    tone === 'error'
      ? 'bg-rose-950 text-rose-50 border-rose-700/60'
      : tone === 'info'
        ? 'bg-slate-900 text-slate-50 border-slate-700/60'
        : 'bg-slate-900 text-white border-white/15';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-sm pointer-events-none flex justify-center"
    >
      <div
        key={toast.id}
        className={`animate-toast pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium shadow-2xl ${toneClasses}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{toast.text}</span>
      </div>
    </div>
  );
}
