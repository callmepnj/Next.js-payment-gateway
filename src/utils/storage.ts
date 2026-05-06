import {
  CardMetadata,
  Currency,
  Transaction,
  isCardType,
  isCurrency,
  isTransactionStatus,
} from '@/types';

const TRANSACTION_HISTORY_STORAGE_KEY = 'payment-gateway:transaction-history';

interface TransactionHistoryStorageShape {
  version: 1;
  transactionHistory: Transaction[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCardMetadata = (value: unknown): value is CardMetadata => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.cardholderName === 'string' &&
    typeof value.cardLastFourDigits === 'string' &&
    typeof value.expiryDate === 'string' &&
    isCardType(value.cardType)
  );
};

const normalizeCurrency = (value: unknown): Currency | null =>
  isCurrency(value) ? value : null;

const isTransaction = (value: unknown): value is Transaction => {
  if (!isRecord(value)) {
    return false;
  }

  const currency = normalizeCurrency(value.currency);

  return (
    typeof value.transactionId === 'string' &&
    typeof value.amount === 'number' &&
    currency !== null &&
    isTransactionStatus(value.status) &&
    typeof value.timestamp === 'string' &&
    typeof value.attemptCount === 'number' &&
    typeof value.maxAttempts === 'number' &&
    (value.failureReason === undefined ||
      typeof value.failureReason === 'string') &&
    isCardMetadata(value.cardMetadata)
  );
};

const isTransactionHistoryStorageShape = (
  value: unknown
): value is TransactionHistoryStorageShape => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.version === 1 &&
    Array.isArray(value.transactionHistory) &&
    value.transactionHistory.every(isTransaction)
  );
};

export const readTransactionHistory = (): Transaction[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(
      TRANSACTION_HISTORY_STORAGE_KEY
    );

    if (!rawValue) {
      return [];
    }

    const parsedValue: unknown = JSON.parse(rawValue);

    if (!isTransactionHistoryStorageShape(parsedValue)) {
      return [];
    }

    return parsedValue.transactionHistory;
  } catch {
    return [];
  }
};

export const writeTransactionHistory = (
  transactionHistory: Transaction[]
): void => {
  if (typeof window === 'undefined') {
    return;
  }

  const payload: TransactionHistoryStorageShape = {
    version: 1,
    transactionHistory,
  };

  try {
    window.localStorage.setItem(
      TRANSACTION_HISTORY_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    return;
  }
};
