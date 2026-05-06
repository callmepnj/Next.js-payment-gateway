import {
  CardType,
  FormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '@/types';
import { detectCardType, getCVVLength, sanitizeCardNumber } from '@/utils/card';

const CARD_NUMBER_LENGTHS: Record<CardType, number[]> = {
  visa: [13, 16, 19],
  mastercard: [16],
  amex: [15],
  unknown: [13, 14, 15, 16, 17, 18, 19],
};

const luhnCheck = (cardNumber: string): boolean => {
  let sum = 0;
  let shouldDouble = false;

  for (let index = cardNumber.length - 1; index >= 0; index -= 1) {
    let digit = Number(cardNumber[index]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};

export const isFormComplete = (values: PaymentFormValues): boolean =>
  values.cardholderName.trim().length > 0 &&
  values.cardNumber.trim().length > 0 &&
  values.expiryDate.trim().length > 0 &&
  values.cvv.trim().length > 0 &&
  values.amount.trim().length > 0;

export const validateCardholderName = (name: string): string | undefined => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return 'Cardholder name is required.';
  }

  if (trimmedName.length < 3) {
    return 'Name must be at least 3 characters.';
  }

  if (!/^[A-Za-z\s'-]+$/.test(trimmedName)) {
    return 'Use letters, spaces, apostrophes, or hyphens only.';
  }

  return undefined;
};

export const validateCardNumber = (cardNumber: string): string | undefined => {
  const digits = sanitizeCardNumber(cardNumber);

  if (!digits) {
    return 'Card number is required.';
  }

  const cardType = detectCardType(digits);
  const validLengths = CARD_NUMBER_LENGTHS[cardType];

  if (!validLengths.includes(digits.length)) {
    if (cardType === 'amex') {
      return 'American Express cards must have 15 digits.';
    }

    if (cardType === 'mastercard') {
      return 'Mastercard numbers must have 16 digits.';
    }

    if (cardType === 'visa') {
      return 'Visa cards must have 13, 16, or 19 digits.';
    }

    return 'Card number must be between 13 and 19 digits.';
  }

  if (!luhnCheck(digits)) {
    return 'Enter a valid card number.';
  }

  return undefined;
};

export const validateExpiryDate = (expiryDate: string): string | undefined => {
  if (!expiryDate.trim()) {
    return 'Expiry date is required.';
  }

  if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
    return 'Use MM/YY format.';
  }

  const [monthText, yearText] = expiryDate.split('/');
  const month = Number(monthText);
  const year = Number(yearText);

  if (month < 1 || month > 12) {
    return 'Enter a valid month.';
  }

  const now = new Date();
  const expiry = new Date(2000 + year, month, 0, 23, 59, 59, 999);

  if (Number.isNaN(expiry.getTime())) {
    return 'Enter a valid expiry date.';
  }

  if (expiry < now) {
    return 'Card has expired.';
  }

  return undefined;
};

export const validateCVV = (
  cvv: string,
  cardType: CardType
): string | undefined => {
  if (!cvv.trim()) {
    return 'CVV is required.';
  }

  if (!/^\d+$/.test(cvv)) {
    return 'CVV must contain digits only.';
  }

  const expectedLength = getCVVLength(cardType);

  if (cvv.length !== expectedLength) {
    const cardLabel =
      cardType === 'amex' ? 'American Express' : 'Visa or Mastercard';
    return `CVV must be ${expectedLength} digits for ${cardLabel}.`;
  }

  return undefined;
};

export const validateAmount = (amount: string): string | undefined => {
  if (!amount.trim()) {
    return 'Amount is required.';
  }

  const parsedAmount = Number(amount);

  if (Number.isNaN(parsedAmount)) {
    return 'Enter a valid amount.';
  }

  if (parsedAmount <= 0) {
    return 'Amount must be greater than 0.';
  }

  if (parsedAmount > 999999.99) {
    return 'Amount must be less than 1,000,000.';
  }

  return undefined;
};

export const validatePaymentField = (
  field: PaymentFormField,
  values: PaymentFormValues
): string | undefined => {
  switch (field) {
    case 'cardholderName':
      return validateCardholderName(values.cardholderName);
    case 'cardNumber':
      return validateCardNumber(values.cardNumber);
    case 'expiryDate':
      return validateExpiryDate(values.expiryDate);
    case 'cvv':
      return validateCVV(values.cvv, detectCardType(values.cardNumber));
    case 'amount':
      return validateAmount(values.amount);
    default:
      return undefined;
  }
};

export const validateForm = (values: PaymentFormValues): FormErrors => {
  const nextErrors: FormErrors = {};
  const fields: PaymentFormField[] = [
    'cardholderName',
    'cardNumber',
    'expiryDate',
    'cvv',
    'amount',
  ];

  fields.forEach((field) => {
    const fieldError = validatePaymentField(field, values);
    if (fieldError) {
      nextErrors[field] = fieldError;
    }
  });

  return nextErrors;
};

export const isFormValid = (
  values: PaymentFormValues,
  errors: FormErrors
): boolean => isFormComplete(values) && Object.keys(errors).length === 0;
