import React from 'react';

const baseInputClass =
  'w-full rounded-md border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ hasError, className = '', ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} min-h-[40px] ${hasError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400'} ${className}`}
      {...props}
    />
  )
);
TextInput.displayName = 'TextInput';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError, className = '', rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} py-2.5 ${hasError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400'} ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ hasError, className = '', children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`${baseInputClass} min-h-[40px] ${hasError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400'} ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, id, className = '', ...props }) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  return (
    <label htmlFor={inputId} className={`inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px] ${className}`}>
      <input
        id={inputId}
        type="checkbox"
        className="h-4 w-4 rounded border-slate-300 text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        {...props}
      />
      <span className="text-sm text-slate-800">{label}</span>
    </label>
  );
};

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onChange, label, description, disabled }) => {
  const id = React.useId();
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-slate-900 cursor-pointer">
          {label}
        </label>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:opacity-50 ${
          checked ? 'bg-blue-700 border-blue-700' : 'bg-slate-200 border-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface RadioGroupProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
}

export const RadioGroup: React.FC<RadioGroupProps> = ({ name, value, onChange, options }) => (
  <div className="space-y-2" role="radiogroup">
    {options.map((opt) => (
      <label
        key={opt.value}
        className={`flex items-start gap-3 rounded-md border p-3 cursor-pointer transition-colors ${
          value === opt.value ? 'border-blue-700 bg-blue-50/40' : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <input
          type="radio"
          name={name}
          value={opt.value}
          checked={value === opt.value}
          onChange={() => onChange(opt.value)}
          className="mt-0.5 h-4 w-4 border-slate-300 text-blue-700 focus-visible:ring-blue-700"
        />
        <div>
          <span className="block text-sm font-medium text-slate-900">{opt.label}</span>
          {opt.description && <span className="block text-xs text-slate-500 mt-0.5">{opt.description}</span>}
        </div>
      </label>
    ))}
  </div>
);
