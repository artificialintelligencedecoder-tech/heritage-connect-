import { AlertCircle, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading heritage records...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-espresso-700">
      <Loader2 className="h-8 w-8 animate-spin text-terracotta-600" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-terracotta-300 bg-terracotta-50 px-5 py-4 text-terracotta-900 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-terracotta-600 mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Unable to complete request</p>
          <p className="text-sm text-terracotta-800 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-lg bg-terracotta-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-700"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function DemoBadge({ isDemo }: { isDemo?: boolean }) {
  if (!isDemo) return null;
  return (
    <span
      title="Sample demonstration record compiled from public cultural references"
      className="inline-flex items-center rounded-full border border-gold-300 bg-gold-50 px-2.5 py-0.5 text-[11px] font-medium text-gold-700"
    >
      Demo Entry
    </span>
  );
}
