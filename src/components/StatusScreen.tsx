'use client';

import React, { useEffect, useRef } from 'react';
import { PaymentStatus } from '@/types';

interface StatusScreenProps {
  status: PaymentStatus;
  message?: string;
  attempts?: number;
  maxAttempts?: number;
  onRetry?: () => void;
  canRetry?: boolean;
  onDone?: () => void;
  isFinalFailure?: boolean;
}

const STATUS_CONFIG: Record<
  Exclude<PaymentStatus, 'idle' | 'processing'>,
  {
    title: string;
    badge: string;
    bodyClassName: string;
    textClassName: string;
    iconClassName: string;
    primaryButtonClassName: string;
  }
> = {
  success: {
    title: 'Payment Successful',
    badge: 'OK',
    bodyClassName: 'border-green-200 bg-green-50',
    textClassName: 'text-green-800',
    iconClassName: 'bg-green-100 text-green-700',
    primaryButtonClassName: 'bg-green-600 hover:bg-green-700',
  },
  failed: {
    title: 'Payment Failed',
    badge: 'X',
    bodyClassName: 'border-red-200 bg-red-50',
    textClassName: 'text-red-800',
    iconClassName: 'bg-red-100 text-red-700',
    primaryButtonClassName: 'bg-red-600 hover:bg-red-700',
  },
  timeout: {
    title: 'Payment Timed Out',
    badge: '!',
    bodyClassName: 'border-amber-200 bg-amber-50',
    textClassName: 'text-amber-800',
    iconClassName: 'bg-amber-100 text-amber-700',
    primaryButtonClassName: 'bg-amber-600 hover:bg-amber-700',
  },
};

export const StatusScreen: React.FC<StatusScreenProps> = ({
  status,
  message,
  attempts = 1,
  maxAttempts = 3,
  onRetry,
  canRetry = false,
  onDone,
  isFinalFailure = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== 'idle' && status !== 'processing') {
      containerRef.current?.focus();
    }
  }, [status]);

  if (status === 'idle') {
    return null;
  }

  if (status === 'processing') {
    return (
      <div
        ref={containerRef}
        tabIndex={-1}
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-4 rounded-lg border border-blue-100 bg-blue-50 px-6 py-12 text-center"
      >
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-blue-600" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-800">
            Processing payment
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Attempt {attempts} of {maxAttempts}
          </p>
        </div>
      </div>
    );
  }

  const config = STATUS_CONFIG[status];

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={`rounded-lg border-2 p-8 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${config.bodyClassName}`}
    >
      <div
        className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold ${config.iconClassName}`}
      >
        {config.badge}
      </div>
      <h2 className={`text-2xl font-bold ${config.textClassName}`}>
        {config.title}
      </h2>
      {message ? (
        <p className={`mx-auto mt-2 max-w-md text-sm ${config.textClassName}`}>
          {message}
        </p>
      ) : null}
      {status !== 'success' ? (
        <p className={`mt-4 text-sm font-medium ${config.textClassName}`}>
          Attempt {attempts} of {maxAttempts}
        </p>
      ) : null}
      {isFinalFailure ? (
        <p className={`mt-2 text-sm ${config.textClassName}`}>
          Retries are now disabled for this payment.
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {canRetry && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className={`rounded-lg px-6 py-2 font-semibold text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${config.primaryButtonClassName}`}
          >
            Retry Payment
          </button>
        ) : null}
        {status === 'success' && onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white transition-colors duration-200 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Start New Payment
          </button>
        ) : null}
        {!canRetry && status !== 'success' && onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white transition-colors duration-200 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Back to Form
          </button>
        ) : null}
      </div>
    </div>
  );
};
