import {
  PaymentApiError,
  PaymentPayload,
  PaymentResponse,
} from '@/types';

export const PAYMENT_API_TIMEOUT_MS = 6000;
export const PAYMENT_TIMEOUT_RESPONSE_MS = 8000;
export const MINIMUM_PROCESSING_STATE_MS = 1200;

const isPaymentResponse = (value: unknown): value is PaymentResponse => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.transactionId === 'string' &&
    typeof response.message === 'string' &&
    typeof response.timestamp === 'string' &&
    (response.status === 'success' ||
      response.status === 'failed' ||
      response.status === 'timeout') &&
    (response.failureReason === undefined ||
      typeof response.failureReason === 'string')
  );
};

const extractServerMessage = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const payload = value as Record<string, unknown>;

  if (typeof payload.message === 'string') {
    return payload.message;
  }

  if (typeof payload.failureReason === 'string') {
    return payload.failureReason;
  }

  return undefined;
};

const toPaymentApiError = (error: unknown): PaymentApiError => {
  if (error instanceof PaymentApiError) {
    return error;
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new PaymentApiError(
      'timeout',
      'The payment request timed out. Please try again.'
    );
  }

  if (error instanceof TypeError) {
    return new PaymentApiError(
      'network',
      'A network error prevented the payment request. Please try again.'
    );
  }

  if (error instanceof Error) {
    return new PaymentApiError(
      'server',
      'The payment gateway is unavailable right now. Please try again.',
      undefined,
      error.message
    );
  }

  return new PaymentApiError(
    'invalid-response',
    'The payment gateway returned an unexpected response.'
  );
};

export const makePaymentRequest = async (
  payload: PaymentPayload
): Promise<PaymentResponse> => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    PAYMENT_API_TIMEOUT_MS
  );

  try {
    const response = await fetch('/api/pay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawResponse: unknown = await response
      .json()
      .catch(() => undefined as unknown);

    if (!response.ok) {
      throw new PaymentApiError(
        'server',
        extractServerMessage(rawResponse) ??
          'The payment gateway could not process this request.',
        response.status
      );
    }

    if (!isPaymentResponse(rawResponse)) {
      throw new PaymentApiError(
        'invalid-response',
        'The payment gateway returned an unexpected response.'
      );
    }

    return rawResponse;
  } catch (error: unknown) {
    throw toPaymentApiError(error);
  } finally {
    window.clearTimeout(timeoutId);
  }
};

export const generateTransactionId = (): string => crypto.randomUUID();

export const waitForMinimumProcessingState = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, MINIMUM_PROCESSING_STATE_MS);
  });
};
