'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  FormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '@/types';
import {
  detectCardType,
  formatCardNumber,
  formatCVV,
  formatExpiryDate,
} from '@/utils/card';
import {
  isFormComplete,
  isFormValid,
  validateForm,
  validatePaymentField,
} from '@/utils/validation';

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

type TouchedFields = Partial<Record<PaymentFormField, boolean>>;

const FORM_FIELDS: PaymentFormField[] = [
  'cardholderName',
  'cardNumber',
  'expiryDate',
  'cvv',
  'amount',
];

const applyFieldFormatting = (
  fieldName: PaymentFormField,
  rawValue: string,
  previousValues: PaymentFormValues
): string => {
  switch (fieldName) {
    case 'cardNumber':
      return formatCardNumber(rawValue);
    case 'expiryDate':
      return formatExpiryDate(rawValue);
    case 'cvv':
      return formatCVV(rawValue, detectCardType(previousValues.cardNumber));
    default:
      return rawValue;
  }
};

export const usePaymentForm = () => {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});

  const setFieldError = useCallback(
    (fieldName: PaymentFormField, nextValues: PaymentFormValues) => {
      const fieldError = validatePaymentField(fieldName, nextValues);

      setErrors((previousErrors) => {
        const nextErrors = { ...previousErrors };

        if (fieldError) {
          nextErrors[fieldName] = fieldError;
        } else {
          delete nextErrors[fieldName];
        }

        return nextErrors;
      });
    },
    []
  );

  const handleChange = useCallback(
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ): void => {
      const fieldName = event.target.name as keyof PaymentFormValues;
      const rawValue = event.target.value;

      if (fieldName === 'currency') {
        const nextValues: PaymentFormValues = {
          ...values,
          currency: rawValue === 'USD' ? 'USD' : 'INR',
        };

        setValues(nextValues);
        return;
      }

      const paymentFieldName = fieldName as PaymentFormField;
      const formattedValue = applyFieldFormatting(
        paymentFieldName,
        rawValue,
        values
      );
      const nextValues: PaymentFormValues = {
        ...values,
        [paymentFieldName]: formattedValue,
      };

      setValues(nextValues);

      if (touched[paymentFieldName]) {
        setFieldError(paymentFieldName, nextValues);
      }

      if (paymentFieldName === 'cardNumber' && touched.cvv) {
        setFieldError('cvv', nextValues);
      }
    },
    [setFieldError, touched, values]
  );

  const handleBlur = useCallback(
    (
      event: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
    ): void => {
      const fieldName = event.target.name as keyof PaymentFormValues;

      if (fieldName === 'currency') {
        return;
      }

      const paymentFieldName = fieldName as PaymentFormField;

      setTouched((previousTouched) => ({
        ...previousTouched,
        [paymentFieldName]: true,
      }));

      setFieldError(paymentFieldName, values);

      if (paymentFieldName === 'cardNumber' && touched.cvv) {
        setFieldError('cvv', values);
      }
    },
    [setFieldError, touched.cvv, values]
  );

  const validateAllFields = useCallback((): boolean => {
    const nextErrors = validateForm(values);

    setErrors(nextErrors);
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiryDate: true,
      cvv: true,
      amount: true,
    });

    return isFormValid(values, nextErrors);
  }, [values]);

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
  }, []);

  const complete = useMemo(() => isFormComplete(values), [values]);
  const valid = useMemo(() => isFormValid(values, errors), [errors, values]);
  const cardType = useMemo(
    () => detectCardType(values.cardNumber),
    [values.cardNumber]
  );

  return {
    values,
    errors,
    touched,
    cardType,
    handleChange,
    handleBlur,
    validateAllFields,
    reset,
    isFormComplete: complete,
    isFormValid: valid,
    requiredFields: FORM_FIELDS,
  };
};
