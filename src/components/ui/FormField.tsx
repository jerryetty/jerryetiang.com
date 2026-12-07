import React from 'react';

export interface FieldErrorProps {
  error?: string | string[];
  id?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({ error, id }) => {
  if (!error) return null;
  const message = Array.isArray(error) ? error.join(', ') : error;
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-red-700 mt-1.5">
      {message}
    </p>
  );
};

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string | string[];
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className = '',
}) => {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-800 mb-1.5">
        {label}
        {required && (
          <span className="text-red-700 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
      <FieldError error={error} id={errorId} />
    </div>
  );
};
