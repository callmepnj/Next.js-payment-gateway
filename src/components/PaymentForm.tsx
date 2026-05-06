'use client';

import React, { useCallback } from 'react';
import { AmountInput } from './AmountInput';
import { CardInput } from './CardInput';
import { CardPreview } from './CardPreview';
import { StatusScreen } from './StatusScreen';
import { usePaymentForm } from '@/hooks/usePaymentForm';
import { usePaymentSubmission } from '@/hooks/usePaymentSubmission';
import { getCVVLength } from '@/utils/card';

export const PaymentForm: React.FC = () => {
  const form = usePaymentForm();
  const {
    currentStatus,
    currentError,
    attempts,
    maxAttempts,
    canRetry,
    isFinalFailure,
    submitPayment,
    retryPayment,
    resetCurrentPaymentState,
  } = usePaymentSubmission();

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!form.validateAllFields()) {
        return;
      }

      await submitPayment(form.values);
    },
    [form, submitPayment]
  );

  const handleRetry = useCallback(async () => {
    if (!form.validateAllFields()) {
      return;
    }

    await retryPayment(form.values);
  }, [form, retryPayment]);

  const handleReset = useCallback(() => {
    form.reset();
    resetCurrentPaymentState();
  }, [form, resetCurrentPaymentState]);

  const formLocked = currentStatus === 'processing';
  const showStatusScreen =
    currentStatus === 'success' ||
    currentStatus === 'failed' ||
    currentStatus === 'timeout';
  const submitDisabled =
    formLocked || !form.isFormComplete || !form.isFormValid;
  const cvvLength = getCVVLength(form.cardType);
  const submitLabel =
    currentStatus === 'processing' ? 'Processing...' : 'Pay Now';

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
        <div>
          {showStatusScreen ? (
            <StatusScreen
              status={currentStatus}
              message={currentError ?? undefined}
              attempts={attempts}
              maxAttempts={maxAttempts}
              onRetry={handleRetry}
              canRetry={canRetry}
              onDone={handleReset}
              isFinalFailure={isFinalFailure}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Payment Details
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Enter your card information to continue.
                </p>
              </div>

              <CardInput
                label="Cardholder Name"
                name="cardholderName"
                value={form.values.cardholderName}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                placeholder="John Doe"
                error={form.errors.cardholderName}
                touched={form.touched.cardholderName}
                autoComplete="cc-name"
                disabled={formLocked}
              />

              <CardInput
                label="Card Number"
                name="cardNumber"
                value={form.values.cardNumber}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                placeholder="4111 1111 1111 1111"
                error={form.errors.cardNumber}
                touched={form.touched.cardNumber}
                autoComplete="cc-number"
                inputMode="numeric"
                maxLength={23}
                disabled={formLocked}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CardInput
                  label="Expiry Date"
                  name="expiryDate"
                  value={form.values.expiryDate}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  placeholder="MM/YY"
                  error={form.errors.expiryDate}
                  touched={form.touched.expiryDate}
                  autoComplete="cc-exp"
                  inputMode="numeric"
                  maxLength={5}
                  disabled={formLocked}
                />
                <CardInput
                  label="CVV"
                  name="cvv"
                  value={form.values.cvv}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  placeholder={cvvLength === 4 ? '1234' : '123'}
                  error={form.errors.cvv}
                  touched={form.touched.cvv}
                  autoComplete="cc-csc"
                  inputMode="numeric"
                  type="password"
                  maxLength={cvvLength}
                  disabled={formLocked}
                />
              </div>

              <AmountInput
                amount={form.values.amount}
                currency={form.values.currency}
                onAmountChange={form.handleChange}
                onCurrencyChange={form.handleChange}
                onBlur={form.handleBlur}
                error={form.errors.amount}
                touched={form.touched.amount}
                disabled={formLocked}
              />

              {currentStatus === 'processing' ? (
                <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                  Attempt {attempts} of {maxAttempts}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitDisabled}
                className={`w-full rounded-lg px-4 py-3 font-semibold text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  submitDisabled
                    ? 'cursor-not-allowed bg-gray-400 opacity-60'
                    : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99]'
                }`}
              >
                {submitLabel}
              </button>
            </form>
          )}
        </div>

        <CardPreview
          cardholderName={form.values.cardholderName}
          cardNumber={form.values.cardNumber}
          expiryDate={form.values.expiryDate}
          cardType={form.cardType}
        />
      </div>
    </div>
  );
};
