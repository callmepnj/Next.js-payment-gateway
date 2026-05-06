'use client';

import React, { useEffect, useState } from 'react';
import { PaymentForm } from '@/components/PaymentForm';
import { TransactionHistory } from '@/components/TransactionHistory';
import { usePaymentStore } from '@/store/paymentStore';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'payment' | 'history'>('payment');
  const transactionHistory = usePaymentStore(
    (state) => state.transactionHistory
  );
  const hasHydratedHistory = usePaymentStore(
    (state) => state.hasHydratedHistory
  );
  const hydrateTransactionHistory = usePaymentStore(
    (state) => state.hydrateTransactionHistory
  );

  useEffect(() => {
    hydrateTransactionHistory();
  }, [hydrateTransactionHistory]);

  if (!hasHydratedHistory) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="relative mx-auto mb-4 h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-blue-600" />
          </div>
          <p className="text-gray-600">Loading payment workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Payment Gateway
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Secure payment processing demo
          </p>
        </div>
      </header>

      <div className="sticky top-[72px] z-10 border-b border-gray-200 bg-white sm:top-[88px]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <button
              type="button"
              onClick={() => setActiveTab('payment')}
              className={`rounded border-b-2 px-1 py-4 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                activeTab === 'payment'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-700 hover:border-gray-300 hover:text-gray-900'
              }`}
            >
              Payment Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`rounded border-b-2 px-1 py-4 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-700 hover:border-gray-300 hover:text-gray-900'
              }`}
            >
              Transaction History ({transactionHistory.length})
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {activeTab === 'payment' ? (
          <PaymentForm />
        ) : (
          <div className="max-w-5xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              Transaction History
            </h2>
            <TransactionHistory transactions={transactionHistory} />
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-600">
        <p>This demo simulates payments only. No real charges are processed.</p>
      </footer>
    </div>
  );
}
