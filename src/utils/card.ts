import { CardType, Currency } from '@/types';

const NON_DIGIT_PATTERN = /\D/g;

export const sanitizeCardNumber = (value: string): string =>
  value.replace(NON_DIGIT_PATTERN, '').slice(0, 19);

export const formatCardNumber = (value: string): string => {
  const digits = sanitizeCardNumber(value);
  return digits.match(/.{1,4}/g)?.join(' ') ?? '';
};

const isMastercardPrefix = (digits: string): boolean => {
  if (/^5[1-5]/.test(digits)) {
    return true;
  }

  if (!digits.startsWith('2') || digits.length < 2) {
    return false;
  }

  const prefixLength = Math.min(digits.length, 4);
  const prefixValue = Number(digits.slice(0, prefixLength));

  if (prefixLength === 2) {
    return prefixValue >= 22 && prefixValue <= 27;
  }

  if (prefixLength === 3) {
    return prefixValue >= 222 && prefixValue <= 272;
  }

  return prefixValue >= 2221 && prefixValue <= 2720;
};

export const detectCardType = (cardNumber: string): CardType => {
  const digits = sanitizeCardNumber(cardNumber);

  if (digits.length === 0) {
    return 'unknown';
  }

  if (digits.startsWith('4')) {
    return 'visa';
  }

  if (/^3[47]/.test(digits)) {
    return 'amex';
  }

  if (isMastercardPrefix(digits)) {
    return 'mastercard';
  }

  return 'unknown';
};

export const getCardTypeLabel = (cardType: CardType): string => {
  switch (cardType) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'American Express';
    default:
      return 'Card';
  }
};

export const formatExpiryDate = (value: string): string => {
  const digits = value.replace(NON_DIGIT_PATTERN, '').slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export const formatCVV = (value: string, cardType: CardType): string =>
  value.replace(NON_DIGIT_PATTERN, '').slice(0, getCVVLength(cardType));

export const getCardLastFourDigits = (cardNumber: string): string =>
  sanitizeCardNumber(cardNumber).slice(-4);

export const getCVVLength = (cardType: CardType): number =>
  cardType === 'amex' ? 4 : 3;

export const getCardNumberDisplay = (cardNumber: string): string => {
  if (!cardNumber) {
    return '1234 5678 9012 3456';
  }

  return cardNumber;
};

export const getCurrencySymbol = (currency: Currency): string =>
  currency === 'INR' ? 'Rs' : '$';
