export type PaymentStatus =
  | 'idle'
  | 'processing'
  | 'success'
  | 'failed'
  | 'timeout';

export type TransactionStatus = Exclude<PaymentStatus, 'idle'>;

export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Currency = 'INR' | 'USD';

export type PaymentFormField =
  | 'cardholderName'
  | 'cardNumber'
  | 'expiryDate'
  | 'cvv'
  | 'amount';

export interface FormErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  amount?: string;
}

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface CardMetadata {
  cardholderName: string;
  cardLastFourDigits: string;
  cardType: CardType;
  expiryDate: string;
}

export interface PaymentPayload {
  transactionId: string;
  amount: number;
  currency: Currency;
  cardMetadata: CardMetadata;
}

export interface PaymentResponse {
  transactionId: string;
  status: Exclude<TransactionStatus, 'processing'>;
  message: string;
  timestamp: string;
  failureReason?: string;
}

export interface Transaction {
  transactionId: string;
  amount: number;
  currency: Currency;
  status: TransactionStatus;
  timestamp: string;
  attemptCount: number;
  maxAttempts: number;
  failureReason?: string;
  cardMetadata: CardMetadata;
}

export interface PaymentSubmissionContext {
  currentStatus: PaymentStatus;
  currentTransactionId: string | null;
  currentError: string | null;
  attempts: number;
  maxAttempts: number;
}

export type PaymentApiErrorKind =
  | 'timeout'
  | 'network'
  | 'server'
  | 'invalid-response';

export class PaymentApiError extends Error {
  readonly kind: PaymentApiErrorKind;
  readonly statusCode?: number;
  readonly userMessage: string;

  constructor(
    kind: PaymentApiErrorKind,
    userMessage: string,
    statusCode?: number,
    message?: string
  ) {
    super(message ?? userMessage);
    this.name = 'PaymentApiError';
    this.kind = kind;
    this.statusCode = statusCode;
    this.userMessage = userMessage;
  }
}

export const isPaymentApiError = (
  value: unknown
): value is PaymentApiError => value instanceof PaymentApiError;

export const isCurrency = (value: unknown): value is Currency =>
  value === 'INR' || value === 'USD';

export const isCardType = (value: unknown): value is CardType =>
  value === 'visa' ||
  value === 'mastercard' ||
  value === 'amex' ||
  value === 'unknown';

export const isTransactionStatus = (
  value: unknown
): value is TransactionStatus =>
  value === 'processing' ||
  value === 'success' ||
  value === 'failed' ||
  value === 'timeout';
