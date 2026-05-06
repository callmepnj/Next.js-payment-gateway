import { NextRequest, NextResponse } from 'next/server';
import { PaymentPayload, PaymentResponse } from '@/types';

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card issuer declined the payment',
  'Daily transaction limit reached',
  'Payment blocked for security verification',
];
const MOCK_GATEWAY_TIMEOUT_MS = 8000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isPaymentPayload = (value: unknown): value is PaymentPayload => {
  if (!isRecord(value) || !isRecord(value.cardMetadata)) {
    return false;
  }

  return (
    typeof value.transactionId === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    (value.currency === 'INR' || value.currency === 'USD') &&
    typeof value.cardMetadata.cardholderName === 'string' &&
    typeof value.cardMetadata.cardLastFourDigits === 'string' &&
    typeof value.cardMetadata.expiryDate === 'string' &&
    (value.cardMetadata.cardType === 'visa' ||
      value.cardMetadata.cardType === 'mastercard' ||
      value.cardMetadata.cardType === 'amex' ||
      value.cardMetadata.cardType === 'unknown')
  );
};

const createResponse = (
  payload: PaymentResponse,
  status = 200
): NextResponse<PaymentResponse> => NextResponse.json(payload, { status });

export async function POST(
  request: NextRequest
): Promise<NextResponse<PaymentResponse>> {
  try {
    const body: unknown = await request.json();

    if (!isPaymentPayload(body)) {
      return createResponse(
        {
          transactionId: 'unknown',
          status: 'failed',
          message: 'Invalid payment request.',
          timestamp: new Date().toISOString(),
          failureReason: 'Please review the payment details and try again.',
        },
        400
      );
    }

    const timestamp = new Date().toISOString();
    const outcome = Math.random();

    if (outcome < 0.6) {
      return createResponse({
        transactionId: body.transactionId,
        status: 'success',
        message: 'Payment processed successfully.',
        timestamp,
      });
    }

    if (outcome < 0.85) {
      const failureReason =
        FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];

      return createResponse({
        transactionId: body.transactionId,
        status: 'failed',
        message: 'The payment could not be completed.',
        timestamp,
        failureReason,
      });
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, MOCK_GATEWAY_TIMEOUT_MS);
    });

    return createResponse({
      transactionId: body.transactionId,
      status: 'timeout',
      message: 'The payment gateway took too long to respond.',
      timestamp,
      failureReason: 'The bank did not respond in time.',
    });
  } catch {
    return createResponse(
      {
        transactionId: 'unknown',
        status: 'failed',
        message: 'The payment service is unavailable right now.',
        timestamp: new Date().toISOString(),
        failureReason: 'Please try again in a moment.',
      },
      500
    );
  }
}
