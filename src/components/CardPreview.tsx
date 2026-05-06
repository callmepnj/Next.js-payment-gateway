'use client';

import React from 'react';
import { CardType } from '@/types';
import { getCardNumberDisplay, getCardTypeLabel } from '@/utils/card';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cardType: CardType;
}

const CARD_GRADIENTS: Record<CardType, string> = {
  visa: 'from-blue-600 to-blue-800',
  mastercard: 'from-orange-500 to-red-600',
  amex: 'from-sky-700 to-cyan-600',
  unknown: 'from-gray-600 to-gray-800',
};

export const CardPreview: React.FC<CardPreviewProps> = ({
  cardholderName,
  cardNumber,
  expiryDate,
  cardType,
}) => {
  const displayCardNumber = getCardNumberDisplay(cardNumber);
  const displayCardholderName = cardholderName || 'CARDHOLDER NAME';
  const displayExpiryDate = expiryDate || 'MM/YY';
  const cardTypeLabel = getCardTypeLabel(cardType);

  return (
    <div className="w-full max-w-md justify-self-center md:justify-self-stretch">
      <div className="md:sticky md:top-8">
        <div
          className={`aspect-video w-full rounded-2xl bg-gradient-to-br ${CARD_GRADIENTS[cardType]} p-6 text-white shadow-2xl transition-transform duration-300 md:hover:scale-[1.02]`}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/70">
                  Gateway
                </p>
                <p className="mt-2 text-lg font-semibold">{cardTypeLabel}</p>
              </div>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
                {cardTypeLabel}
              </span>
            </div>

            <div>
              <p className="text-xl font-medium tracking-[0.2em] sm:text-2xl">
                {displayCardNumber}
              </p>
              <div className="mt-6 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
                    Cardholder Name
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold uppercase tracking-[0.15em] sm:text-base">
                    {displayCardholderName}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
                    Expires
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold sm:text-lg">
                    {displayExpiryDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div className="h-10 w-14 rounded-xl bg-amber-200/80" />
              <p className="text-xs uppercase tracking-[0.4em] text-white/50">
                Secure
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
