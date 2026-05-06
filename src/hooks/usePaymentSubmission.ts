'use client';

import { useCallback, useMemo } from 'react';
import {
  PaymentPayload,
  PaymentFormValues,
  PaymentResponse,
  Transaction,
  TransactionStatus,
  isPaymentApiError,
} from '@/types';
import { usePaymentStore } from '@/store/paymentStore';
import {
  generateTransactionId,
  makePaymentRequest,
  waitForMinimumProcessingState,
} from '@/utils/api';
import {
  detectCardType,
  getCardLastFourDigits,
} from '@/utils/card';

const buildTransaction = (
  values: PaymentFormValues,
  transactionId: string,
  attemptCount: number,
  status: TransactionStatus,
  timestamp: string,
  maxAttempts: number,
  failureReason?: string
): Transaction => ({
  transactionId,
  amount: Number(values.amount),
  currency: values.currency,
  status,
  timestamp,
  attemptCount,
  maxAttempts,
  failureReason,
  cardMetadata: {
    cardholderName: values.cardholderName.trim(),
    cardLastFourDigits: getCardLastFourDigits(values.cardNumber),
    cardType: detectCardType(values.cardNumber),
    expiryDate: values.expiryDate,
  },
});

const getFailureMessage = (
  response: PaymentResponse,
  fallbackMessage: string
): string =>
  response.failureReason?.trim() || response.message.trim() || fallbackMessage;

export const usePaymentSubmission = () => {
  const currentStatus = usePaymentStore((state) => state.currentStatus);
  const currentTransactionId = usePaymentStore(
    (state) => state.currentTransactionId
  );
  const currentError = usePaymentStore((state) => state.currentError);
  const attempts = usePaymentStore((state) => state.attempts);
  const maxAttempts = usePaymentStore((state) => state.maxAttempts);
  const setCurrentPaymentState = usePaymentStore(
    (state) => state.setCurrentPaymentState
  );
  const resetCurrentPaymentState = usePaymentStore(
    (state) => state.resetCurrentPaymentState
  );
  const upsertTransaction = usePaymentStore((state) => state.upsertTransaction);

  const submit = useCallback(
    async (values: PaymentFormValues, reuseTransactionId: boolean) => {
      const transactionId =
        reuseTransactionId && currentTransactionId
          ? currentTransactionId
          : generateTransactionId();
      const attemptCount = reuseTransactionId ? attempts + 1 : 1;
      const processingTimestamp = new Date().toISOString();

      setCurrentPaymentState({
        currentStatus: 'processing',
        currentTransactionId: transactionId,
        currentError: null,
        attempts: attemptCount,
      });

      upsertTransaction(
        buildTransaction(
          values,
          transactionId,
          attemptCount,
          'processing',
          processingTimestamp,
          maxAttempts
        )
      );

      try {
        const payload: PaymentPayload = {
          transactionId,
          amount: Number(values.amount),
          currency: values.currency,
          cardMetadata: {
            cardholderName: values.cardholderName.trim(),
            cardLastFourDigits: getCardLastFourDigits(values.cardNumber),
            cardType: detectCardType(values.cardNumber),
            expiryDate: values.expiryDate,
          },
        };

        const [response] = await Promise.all([
          makePaymentRequest(payload),
          waitForMinimumProcessingState(),
        ]);

        const failureReason =
          response.status === 'success'
            ? undefined
            : getFailureMessage(response, 'Payment failed. Please try again.');
        const nextError =
          response.status === 'success'
            ? null
            : attemptCount >= maxAttempts
            ? `${failureReason} Maximum attempts reached for this payment.`
            : failureReason;

        setCurrentPaymentState({
          currentStatus: response.status,
          currentTransactionId: transactionId,
          currentError: nextError,
          attempts: attemptCount,
        });

        upsertTransaction(
          buildTransaction(
            values,
            transactionId,
            attemptCount,
            response.status,
            response.timestamp,
            maxAttempts,
            failureReason
          )
        );

        return response.status;
      } catch (error: unknown) {
        const status: TransactionStatus =
          isPaymentApiError(error) && error.kind === 'timeout'
            ? 'timeout'
            : 'failed';
        const failureReason = isPaymentApiError(error)
          ? error.userMessage
          : 'Payment failed unexpectedly. Please try again.';
        const finalMessage =
          attemptCount >= maxAttempts
            ? `${failureReason} Maximum attempts reached for this payment.`
            : failureReason;
        const failedTimestamp = new Date().toISOString();

        setCurrentPaymentState({
          currentStatus: status,
          currentTransactionId: transactionId,
          currentError: finalMessage,
          attempts: attemptCount,
        });

        upsertTransaction(
          buildTransaction(
            values,
            transactionId,
            attemptCount,
            status,
            failedTimestamp,
            maxAttempts,
            failureReason
          )
        );

        return status;
      }
    },
    [
      attempts,
      currentTransactionId,
      maxAttempts,
      setCurrentPaymentState,
      upsertTransaction,
    ]
  );

  const submitPayment = useCallback(
    async (values: PaymentFormValues) => submit(values, false),
    [submit]
  );

  const retryPayment = useCallback(async (values: PaymentFormValues) => {
    if (!currentTransactionId || attempts >= maxAttempts) {
      return currentStatus;
    }

    return submit(values, true);
  }, [attempts, currentStatus, currentTransactionId, maxAttempts, submit]);

  const canRetry = useMemo(
    () =>
      (currentStatus === 'failed' || currentStatus === 'timeout') &&
      attempts < maxAttempts,
    [attempts, currentStatus, maxAttempts]
  );

  const isFinalFailure = useMemo(
    () =>
      (currentStatus === 'failed' || currentStatus === 'timeout') &&
      attempts >= maxAttempts,
    [attempts, currentStatus, maxAttempts]
  );

  return {
    currentStatus,
    currentTransactionId,
    currentError,
    attempts,
    maxAttempts,
    canRetry,
    isFinalFailure,
    submitPayment,
    retryPayment,
    resetCurrentPaymentState,
  };
};
