# Payment Gateway UI

## Project overview

This project is a Next.js App Router payment gateway assignment built with
TypeScript and Zustand. It includes a typed mock payment API, real-time form
validation, live card preview, frontend timeout handling with `AbortController`,
retry logic with idempotent transaction IDs, and persistent transaction history
stored in `localStorage`.

## Tech stack

- Next.js 16 App Router
- React 19
- TypeScript in strict mode
- Zustand for global payment lifecycle and history state
- Tailwind CSS 4 for styling

## Setup instructions

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
npm run lint
npm run type-check
npm run build
```

## Folder structure

```text
src/
  app/
    api/pay/route.ts          Mock gateway route handler
    layout.tsx                App shell
    page.tsx                  Payment and history tabs
  components/
    AmountInput.tsx
    CardInput.tsx
    CardPreview.tsx
    PaymentForm.tsx
    StatusScreen.tsx
    TransactionDetails.tsx
    TransactionHistory.tsx
  hooks/
    usePaymentForm.ts         Local form state and validation
    usePaymentSubmission.ts   Submission, retry, and idempotency flow
  store/
    paymentStore.ts           Zustand store for shared payment state
  types/
    index.ts                  Shared TypeScript contracts
  utils/
    api.ts                    Frontend payment request helpers
    card.ts                   Card formatting and detection
    storage.ts                Safe localStorage read and write helpers
    validation.ts             Form validation utilities
```

## Payment lifecycle explanation

1. The user fills out the payment form.
2. `usePaymentForm` formats values while typing and validates fields on blur and
   on subsequent edits.
3. The submit button stays disabled until the form is both complete and valid.
4. On the first submission, `usePaymentSubmission` generates a transaction ID
   with `crypto.randomUUID()`.
5. The frontend sends the typed `PaymentPayload` to `POST /api/pay`.
6. The mock route returns:
   - success about 60 percent of the time
   - failure about 25 percent of the time with a friendly reason
   - timeout about 15 percent of the time by delaying for 8 seconds
7. The UI shows a success, failed, or timeout result screen and records the
   transaction in history.

## Timeout explanation

- The frontend request uses `AbortController`.
- A 6 second timer aborts the fetch request.
- The timeout branch in the mock API waits 8 seconds before responding.
- When the fetch aborts, the frontend maps `AbortError` to a typed timeout error
  and shows a friendly timeout message.
- Network errors and API-returned failures are handled separately.

## Retry and idempotency explanation

- Each new payment gets a single transaction ID before the first attempt.
- Retries reuse that exact transaction ID.
- The maximum number of attempts is 3.
- The status screen shows progress such as `Attempt 2 of 3`.
- Retry is available only for failed and timed out payments while attempts are
  still below the limit.
- The history store updates the existing transaction row by transaction ID, so
  retries never create duplicate history entries.

## Why Zustand

Zustand is used because the payment lifecycle needs shared state across the
form, result screen, and transaction history without Redux-level boilerplate.
The store owns:

- `currentStatus`
- `currentTransactionId`
- `currentError`
- `attempts`
- `maxAttempts`
- `transactionHistory`
- `selectedTransaction`

Local form field values stay inside `usePaymentForm` because they are only
needed by the payment form itself.

## Assumptions

- This is a UI assignment, not a real payment integration.
- Only the last 4 digits of the card are persisted in transaction history.
- `INR` and `USD` are the only supported currencies.
- The mock API performs the result randomization server-side.
- A transaction can be retried only from the current result screen.

## Known limitations

- The project uses TypeScript-based static checking for `npm run lint` because
  no ESLint setup was provided in the starter project and Next.js 16 no longer
  exposes the older `next lint` workflow.
- Manual browser verification still depends on local interaction for final UX
  checks such as focus flow and responsive feel.
- The mock gateway is intentionally simple and does not model real payment rails,
  fraud checks, or issuer callbacks.

## Improvements with more time

- Add automated unit tests for card detection, validation, and storage parsing.
- Add Playwright coverage for retries, timeout handling, and history updates.
- Add transaction filtering and search in history.
- Add more card brands and richer visual card branding.
- Add analytics hooks for success rate, timeout rate, and retry drop-off.
