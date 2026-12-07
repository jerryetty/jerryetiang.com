import React from 'react';
import { CheckCircle2, Clock, Archive, AlertTriangle, XCircle, FileEdit } from 'lucide-react';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  icon?: 'published' | 'draft' | 'scheduled' | 'archived' | 'warning' | 'error' | 'none';
}

const toneStyles: Record<StatusTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone = 'neutral', icon = 'none' }) => {
  const IconComp =
    icon === 'published'
      ? CheckCircle2
      : icon === 'draft'
        ? FileEdit
        : icon === 'scheduled'
          ? Clock
          : icon === 'archived'
            ? Archive
            : icon === 'warning'
              ? AlertTriangle
              : icon === 'error'
                ? XCircle
                : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${toneStyles[tone]}`}
    >
      {IconComp && <IconComp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};

export function publicationStatusBadge(status: string) {
  switch (status) {
    case 'published':
      return <StatusBadge label="Published" tone="success" icon="published" />;
    case 'scheduled':
      return <StatusBadge label="Scheduled" tone="info" icon="scheduled" />;
    case 'review':
      return <StatusBadge label="In Review" tone="warning" icon="warning" />;
    case 'archived':
      return <StatusBadge label="Archived" tone="neutral" icon="archived" />;
    default:
      return <StatusBadge label="Draft" tone="warning" icon="draft" />;
  }
}
