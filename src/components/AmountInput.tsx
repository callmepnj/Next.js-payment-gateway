'use client';

import React from 'react';
import { Currency } from '@/types';
import { getCurrencySymbol } from '@/utils/card';

interface AmountInputProps {
  amount: string;
  currency: Currency;
  onAmountChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onCurrencyChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const AmountInput: React.FC<AmountInputProps> = ({
  amount,
  currency,
  onAmountChange,
  onCurrencyChange,
  onBlur,
  error,
  touched = false,
  disabled = false,
}) => {
  const showError = touched && Boolean(error);
  const errorId = 'amount-error';

  return (
    <div className="mb-4">
      <div className="mb-2 grid grid-cols-2 gap-2">
        <label
          htmlFor="amount"
          className="text-sm font-medium text-gray-700"
        >
          Amount
        </label>
        <label
          htmlFor="currency"
          className="text-sm font-medium text-gray-700"
        >
          Currency
        </label>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
        <div className="relative">
          <span className="absolute left-4 top-2.5 text-sm font-medium text-gray-600">
            {getCurrencySymbol(currency)}
          </span>
          <input
            id="amount"
            type="number"
            name="amount"
            value={amount}
            onChange={onAmountChange}
            onBlur={onBlur}
            placeholder="0.00"
            disabled={disabled}
            step="0.01"
            min="0"
            inputMode="decimal"
            aria-invalid={showError}
            aria-describedby={showError ? errorId : undefined}
            className={`w-full rounded-lg border py-2 pl-10 pr-4 font-mono text-gray-900 placeholder-gray-400 transition-colors duration-200 focus:outline-none ${
              showError
                ? 'border-red-500 ring-1 ring-red-200'
                : 'border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-200'
            } ${disabled ? 'cursor-not-allowed bg-gray-100 opacity-50' : 'bg-white'}`}
          />
        </div>
        <select
          id="currency"
          name="currency"
          value={currency}
          onChange={onCurrencyChange}
          disabled={disabled}
          className={`rounded-lg border px-3 py-2 font-medium text-gray-900 transition-colors duration-200 focus:outline-none ${
            showError
              ? 'border-red-500 ring-1 ring-red-200'
              : 'border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-200'
          } ${disabled ? 'cursor-not-allowed bg-gray-100 opacity-50' : 'bg-white'}`}
        >
          <option value="INR">INR</option>
          <option value="USD">USD</option>
        </select>
      </div>
      {showError ? (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
};
