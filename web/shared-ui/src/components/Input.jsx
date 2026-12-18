import { forwardRef, useId } from 'react';

export const Input = forwardRef(function Input(
  { id, label, error, hint, className = '', required = false, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700">{label}{required && <span aria-hidden="true" className="ml-1 text-gold">*</span>}</label>}
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15 disabled:cursor-not-allowed disabled:bg-slate-50 ${error ? 'border-red-600' : 'border-slate-300'} ${className}`}
        {...props}
      />
      {(error || hint) && <p id={messageId} className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-slate-500'}`}>{error || hint}</p>}
    </div>
  );
});
