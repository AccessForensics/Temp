import React from 'react';
import { nb } from '../design/figmaPrimitives';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  const isSearch = props.type === 'search' || props.name === 'search' || className.includes('search');
  const inputClass = isSearch ? nb.input.search : nb.input.field;

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <span className="text-xs font-bold text-[var(--nb-secondary)] uppercase tracking-wider pl-1 select-none">
          {label}
        </span>
      )}
      <input
        className={`${inputClass} transition-all ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-[var(--nb-primary)] font-semibold pl-1 select-none">{error}</span>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({
  label,
  children,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <span className="text-xs font-bold text-[var(--nb-secondary)] uppercase tracking-wider pl-1 select-none">
          {label}
        </span>
      )}
      <div className="relative w-full">
        <select
          className={`w-full ${nb.input.field} pr-[40px] appearance-none cursor-pointer transition-all ${className}`}
          {...props}
        >
          {children}
        </select>
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[var(--nb-secondary)]">
          <svg className="w-4 h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <span className="text-xs font-bold text-[var(--nb-secondary)] uppercase tracking-wider pl-1 select-none">
          {label}
        </span>
      )}
      <textarea
        className={`${nb.input.textarea} transition-all min-h-[140px] ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-[var(--nb-primary)] font-semibold pl-1 select-none">{error}</span>}
    </div>
  );
};

interface ToggleProps extends React.InputHTMLAttributes<HTMLInputElement> {
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  className = '',
  ...props
}) => {
  return (
    <label className={`flex items-center justify-between cursor-pointer py-2 select-none ${className}`}>
      {label && <span className="text-base text-[var(--nb-text-primary)] font-semibold">{label}</span>}
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only"
          {...props}
        />
        <div className={`w-[44px] h-[24px] rounded-[var(--nb-radius-pill)] transition-colors duration-200 ${checked ? 'bg-[var(--nb-primary)]' : 'bg-[var(--nb-surface-48)]'}`} />
        <div className={`absolute top-0.5 left-0.5 bg-[var(--nb-background)] w-5 h-5 rounded-[var(--nb-radius-pill)] shadow-[var(--nb-shadow-soft)] transition-transform duration-200 transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </div>
    </label>
  );
};
