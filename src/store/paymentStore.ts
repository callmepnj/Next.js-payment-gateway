'use client';

import { create } from 'zustand';
import { PaymentStatus, Transaction } from '@/types';
import {
  readTransactionHistory,
  writeTransactionHistory,
} from '@/utils/storage';

const DEFAULT_MAX_ATTEMPTS = 3;

interface PaymentStore {
  currentStatus: PaymentStatus;
  currentTransactionId: string | null;
  currentError: string | null;
  attempts: number;
  maxAttempts: number;
  transactionHistory: Transaction[];
  selectedTransaction: Transaction | null;
  hasHydratedHistory: boolean;
  hydrateTransactionHistory: () => void;
  setCurrentPaymentState: (
    updates: Partial<{
      currentStatus: PaymentStatus;
      currentTransactionId: string | null;
      currentError: string | null;
      attempts: number;
      maxAttempts: number;
    }>
  ) => void;
  resetCurrentPaymentState: () => void;
  upsertTransaction: (transaction: Transaction) => void;
  getTransactionById: (transactionId: string) => Transaction | null;
  selectTransaction: (transactionId: string | null) => void;
}

const persistTransactionHistory = (transactionHistory: Transaction[]): void => {
  writeTransactionHistory(transactionHistory);
};

export const usePaymentStore = create<PaymentStore>()((set, get) => ({
  currentStatus: 'idle',
  currentTransactionId: null,
  currentError: null,
  attempts: 0,
  maxAttempts: DEFAULT_MAX_ATTEMPTS,
  transactionHistory: [],
  selectedTransaction: null,
  hasHydratedHistory: false,

  hydrateTransactionHistory: () => {
    const nextHistory = readTransactionHistory();
    set((state) => {
      const nextSelectedTransaction =
        state.selectedTransaction === null
          ? null
          : nextHistory.find(
              (transaction) =>
                transaction.transactionId ===
                state.selectedTransaction?.transactionId
            ) ?? null;

      return {
        transactionHistory: nextHistory,
        selectedTransaction: nextSelectedTransaction,
        hasHydratedHistory: true,
      };
    });
  },

  setCurrentPaymentState: (updates) =>
    set((state) => ({
      currentStatus: updates.currentStatus ?? state.currentStatus,
      currentTransactionId:
        updates.currentTransactionId === undefined
          ? state.currentTransactionId
          : updates.currentTransactionId,
      currentError:
        updates.currentError === undefined
          ? state.currentError
          : updates.currentError,
      attempts: updates.attempts ?? state.attempts,
      maxAttempts: updates.maxAttempts ?? state.maxAttempts,
    })),

  resetCurrentPaymentState: () =>
    set({
      currentStatus: 'idle',
      currentTransactionId: null,
      currentError: null,
      attempts: 0,
      maxAttempts: DEFAULT_MAX_ATTEMPTS,
    }),

  upsertTransaction: (transaction) =>
    set((state) => {
      const existingIndex = state.transactionHistory.findIndex(
        (historyTransaction) =>
          historyTransaction.transactionId === transaction.transactionId
      );

      const nextTransactionHistory =
        existingIndex === -1
          ? [transaction, ...state.transactionHistory]
          : state.transactionHistory.map((historyTransaction) =>
              historyTransaction.transactionId === transaction.transactionId
                ? transaction
                : historyTransaction
            );

      persistTransactionHistory(nextTransactionHistory);

      return {
        transactionHistory: nextTransactionHistory,
        selectedTransaction:
          state.selectedTransaction?.transactionId === transaction.transactionId
            ? transaction
            : state.selectedTransaction,
      };
    }),

  getTransactionById: (transactionId) =>
    get().transactionHistory.find(
      (transaction) => transaction.transactionId === transactionId
    ) ?? null,

  selectTransaction: (transactionId) =>
    set((state) => ({
      selectedTransaction:
        transactionId === null
          ? null
          : state.transactionHistory.find(
              (transaction) => transaction.transactionId === transactionId
            ) ?? null,
    })),
}));
