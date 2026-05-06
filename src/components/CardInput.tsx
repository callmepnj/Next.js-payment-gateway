'use client';

import React from 'react';
import { PaymentFormField } from '@/types';

interface CardInputProps {
  label: string;
  name: PaymentFormField;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  touched?: boolean;
  autoComplete?: string;
  type?: React.HTMLInputTypeAttribute;
  maxLength?: number;
  disabled?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}

export const CardInput: React.FC<CardInputProps> = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder = '',
  error,
  touched = false,
  autoComplete,
  type = 'text',
  maxLength,
  disabled = false,
  inputMode,
}) => {
  const showError = touched && Boolean(error);
  const errorId = `${name}-error`;

  return (
    <div className="mb-4">
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        disabled={disabled}
        inputMode={inputMode}
        aria-invalid={showError}
        aria-describedby={showError ? errorId : undefined}
        className={`w-full rounded-lg border px-4 py-2 text-gray-900 placeholder-gray-400 transition-colors duration-200 focus:outline-none ${
          showError
            ? 'border-red-500 ring-1 ring-red-200'
            : 'border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-200'
        } ${disabled ? 'cursor-not-allowed bg-gray-100 opacity-50' : 'bg-white'} ${
          name === 'cardholderName' ? '' : 'font-mono'
        }`}
      />
      {showError ? (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
};
