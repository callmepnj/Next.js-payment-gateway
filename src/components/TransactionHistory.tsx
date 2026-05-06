'use client';

import React from 'react';
import { Transaction, TransactionStatus } from '@/types';
import { usePaymentStore } from '@/store/paymentStore';
import { getCurrencySymbol } from '@/utils/card';
import { TransactionDetails } from './TransactionDetails';

const STATUS_ROW_STYLES: Record<TransactionStatus, string> = {
  processing: 'border-blue-200 bg-blue-50',
  success: 'border-green-200 bg-green-50',
  failed: 'border-red-200 bg-red-50',
  timeout: 'border-amber-200 bg-amber-50',
};

const STATUS_BADGE_STYLES: Record<TransactionStatus, string> = {
  processing: 'bg-blue-100 text-blue-800',
  success: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  timeout: 'bg-amber-100 text-amber-800',
};

const STATUS_LABELS: Record<TransactionStatus, string> = {
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
};

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
}) => {
  const selectedTransaction = usePaymentStore(
    (state) => state.selectedTransaction
  );
  const selectTransaction = usePaymentStore(
    (state) => state.selectTransaction
  );

  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="text-gray-500">No transactions yet.</p>
      </div>
    );
  }

  if (selectedTransaction) {
    return (
      <TransactionDetails
        transaction={selectedTransaction}
        onBack={() => selectTransaction(null)}
      />
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => {
        const currencySymbol = getCurrencySymbol(transaction.currency);

        return (
          <button
            key={transaction.transactionId}
            type="button"
            onClick={() => selectTransaction(transaction.transactionId)}
            className={`w-full rounded-lg border p-4 text-left transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${STATUS_ROW_STYLES[transaction.status]}`}
            aria-label={`View transaction ${transaction.transactionId}`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-gray-900">
                  {transaction.transactionId}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {new Date(transaction.timestamp).toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Attempts: {transaction.attemptCount}
                </p>
              </div>

              <div className="grid min-w-[220px] grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[360px]">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-600">
                    Amount
                  </p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {currencySymbol} {transaction.amount.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-600">
                    Currency
                  </p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {transaction.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-600">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_BADGE_STYLES[transaction.status]}`}
                  >
                    {STATUS_LABELS[transaction.status]}
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-600">
                    Last 4
                  </p>
                  <p className="mt-1 font-mono font-semibold text-gray-900">
                    {transaction.cardMetadata.cardLastFourDigits}
                  </p>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
