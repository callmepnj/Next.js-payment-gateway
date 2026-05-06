'use client';

import React from 'react';
import { Transaction, TransactionStatus } from '@/types';
import { getCardTypeLabel, getCurrencySymbol } from '@/utils/card';

interface TransactionDetailsProps {
  transaction: Transaction;
  onBack: () => void;
}

const STATUS_STYLES: Record<
  TransactionStatus,
  { container: string; text: string; icon: string; iconText: string }
> = {
  processing: {
    container: 'border-blue-200 bg-blue-50',
    text: 'text-blue-800',
    icon: 'bg-blue-100',
    iconText: 'text-blue-700',
  },
  success: {
    container: 'border-green-200 bg-green-50',
    text: 'text-green-800',
    icon: 'bg-green-100',
    iconText: 'text-green-700',
  },
  failed: {
    container: 'border-red-200 bg-red-50',
    text: 'text-red-800',
    icon: 'bg-red-100',
    iconText: 'text-red-700',
  },
  timeout: {
    container: 'border-amber-200 bg-amber-50',
    text: 'text-amber-800',
    icon: 'bg-amber-100',
    iconText: 'text-amber-700',
  },
};

const STATUS_LABELS: Record<TransactionStatus, string> = {
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
};

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  transaction,
  onBack,
}) => {
  const statusStyle = STATUS_STYLES[transaction.status];
  const currencySymbol = getCurrencySymbol(transaction.currency);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="rounded px-2 py-1 font-medium text-blue-600 transition-colors duration-200 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Back to History
      </button>

      <div className={`rounded-lg border p-6 ${statusStyle.container}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className={`text-2xl font-bold ${statusStyle.text}`}>
              {STATUS_LABELS[transaction.status]}
            </h3>
            <p className="mt-2 break-all text-sm text-gray-700">
              Transaction ID: {transaction.transactionId}
            </p>
          </div>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${statusStyle.icon} ${statusStyle.iconText}`}
          >
            {STATUS_LABELS[transaction.status].charAt(0)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Amount
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {currencySymbol} {transaction.amount.toFixed(2)}
          </p>
          <p className="mt-1 text-sm text-gray-600">{transaction.currency}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Attempts
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {transaction.attemptCount} / {transaction.maxAttempts}
          </p>
          {transaction.attemptCount >= transaction.maxAttempts &&
          transaction.status !== 'success' ? (
            <p className="mt-1 text-sm text-red-600">
              Maximum attempts reached
            </p>
          ) : null}
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Timestamp
          </p>
          <p className="mt-2 text-sm font-mono text-gray-900">
            {new Date(transaction.timestamp).toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Card
          </p>
          <p className="mt-2 text-lg font-semibold text-gray-900">
            {getCardTypeLabel(transaction.cardMetadata.cardType)}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Ending in {transaction.cardMetadata.cardLastFourDigits}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
          Cardholder Details
        </p>
        <div className="mt-3 space-y-2">
          <p className="font-medium text-gray-900">
            {transaction.cardMetadata.cardholderName}
          </p>
          <p className="font-mono text-sm text-gray-700">
            Expiry: {transaction.cardMetadata.expiryDate}
          </p>
        </div>
      </div>

      {transaction.failureReason ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Failure Reason
          </p>
          <p className="mt-2 text-sm text-gray-900">
            {transaction.failureReason}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onBack}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors duration-200 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Close
      </button>
    </div>
  );
};
