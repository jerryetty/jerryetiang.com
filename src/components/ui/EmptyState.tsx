import React from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, icon }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
    {icon && <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-600">{icon}</div>}
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);
