import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export interface AlertProps {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
  requestId?: string;
  action?: React.ReactNode;
  className?: string;
}

const styles = {
  info: 'border-blue-200 bg-blue-50/70 text-slate-900',
  success: 'border-emerald-200 bg-emerald-50/70 text-slate-900',
  warning: 'border-amber-200 bg-amber-50/70 text-slate-900',
  error: 'border-red-200 bg-red-50/70 text-slate-900',
};

const iconColors = {
  info: 'text-blue-700',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  error: 'text-red-700',
};

export const Alert: React.FC<AlertProps> = ({
  tone = 'info',
  title,
  description,
  requestId,
  action,
  className = '',
}) => {
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? AlertTriangle
        : tone === 'error'
          ? AlertCircle
          : Info;

  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={`rounded-lg border p-4 ${styles[tone]} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColors[tone]}`} aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{title}</p>
          {description && <p className="text-sm text-slate-700 mt-1">{description}</p>}
          {requestId && (
            <p className="text-xs font-mono text-slate-500 mt-1.5">Reference ID: {requestId}</p>
          )}
          {action && <div className="mt-3">{action}</div>}
        </div>
      </div>
    </div>
  );
};
