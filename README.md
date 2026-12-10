# @borrowbetter/swsdk

> **Internal use only.** This package is maintained by [BorrowBetter](https://borrowbetter.com) for internal projects. It is published publicly for convenience but is not intended for general use. No support or stability guarantees are provided for external consumers.

TypeScript SDK for the [Spinwheel](https://spinwheel.io) credit data and debt profile API. Provides type-safe access to user connection, debt profile fetching, and hydrated user data.

## Installation

```bash
npm install @borrowbetter/swsdk
```

## Requirements

- Node.js >= 22
- Spinwheel API key (provided by your Spinwheel account manager)

## Quick Start

```typescript
import { SpinwheelSDK } from "@borrowbetter/swsdk";

const spinwheel = new SpinwheelSDK({
  apiKey: process.env.SPINWHEEL_API_KEY,
  sandbox: process.env.NODE_ENV !== "production",
});
```

## API

### Connect

Connect a user to Spinwheel via preverified phone or network token.

```typescript
// Preverified phone (requires Spinwheel support approval)
const result = await spinwheel.connect.preverifiedPhone({
  phoneNumber: "+14155552671",
  dateOfBirth: "1990-01-15",
  extUserId: "your-internal-user-id",
  audit: {
    verificationDate: "2025-01-01",
    userConsentDate: "2025-01-01",
    verificationType: "SMS",
  },
});

const { userId } = result.data;

// `dateOfBirth` can be swapped for `firstName` + `lastName` or `ssnLastFourDigits`.
// `audit` also accepts `identityVerifiedTimestamp` / `consentTimestamp` (RFC 3339)
// in place of the dates, plus optional `consentType`, `tosVersion`, `tosLanguage`.

// Network token
const result = await spinwheel.connect.networkToken({
  extUserId: "your-internal-user-id",
  networkToken: "token-from-verification",
  ssnLastFourDigits: "1234",
  dateOfBirth: "1990-01-15",
  audit: { userConsentDate: "2025-01-01" },
});
```

`networkToken` also accepts `include`, which returns a snapshot of the user's *already existing*
credit report alongside the connect response, saving a `userManagement.get` round trip:

```typescript
const { data } = await spinwheel.connect.networkToken({
  extUserId: "your-internal-user-id",
  networkToken: "token-from-verification",
  ssnLastFourDigits: "1234",
  dateOfBirth: "1990-01-15",
  audit: { userConsentDate: "2025-01-01" },
  include: ["CREDIT_REPORT"],
});

if (data.dataStatus?.status === "SUCCESS") {
  data.creditReports;
  data.creditCards;
  data.creditCardSummary; // ...and the other liabilities and summaries
}
```

The connect itself succeeds independently of the snapshot — check `dataStatus` to see whether
the credit data came back:

| `statusCode` | Meaning |
|--------------|---------|
| `2000` | Success — credit reports, liabilities, and summaries returned |
| `4040` | Connected, but no existing credit report was found |
| `4030` | Connected, but no data returned — account not configured for this |
| `5000` | Connected, but credit report retrieval failed |

> Only `CREDIT_REPORT` is supported, and an empty array is rejected with a 400 — omit the field
> entirely if you don't want the extra data. This returns an existing report only; it does not
> trigger a pull, so `debtProfile.fetch` is still the way to source one (a user with no report
> yet comes back `4040`).

### Debt Profile

Trigger an asynchronous credit pull. Results are retrieved via `userManagement.get()` once processing completes.

```typescript
await spinwheel.debtProfile.fetch(userId, {
  creditReport: {
    sourceBureau: "TransUnion",
    type: "1_BUREAU.FULL",
  },
  creditScore: {
    sourceBureau: "TransUnion",
    model: "VANTAGE_SCORE_3_0",
  },
});
```

> Note: Your implementation must display the Spinwheel End User Agreement before calling this method.

### User Management

Retrieve a user's full hydrated profile including all liabilities and credit reports. Always uses the secure endpoint; account number and SSN come back masked unless requested via `unmask`.

```typescript
// By Spinwheel user ID
const { data } = await spinwheel.userManagement.get({ userId });

// By your external user ID
const { data } = await spinwheel.userManagement.get({ extUserId: "your-id" });

// Unmask sensitive fields
const { data } = await spinwheel.userManagement.get({
  userId,
  unmask: ["accountNumber", "ssn"],
});

// Available on the hydrated user
data.profile?.creditScore;
data.creditCardSummary;
data.personalLoanSummary;
data.autoLoanSummary;
data.homeLoanSummary;
data.studentLoanSummary;
data.creditReports;
data.creditCards;
data.personalLoans;
data.autoLoans;
data.homeLoans;
data.studentLoans;
data.miscellaneousLiabilities;
```

### Vehicles

Look up vehicle details by license plate and issuing state.

```typescript
const { data } = await spinwheel.vehicles.parseLicensePlate({
  licensePlate: "ABC1234",
  state: "CA",
});

data.vin;  // "EZVL3FHYP86MXS9UB"
data.name; // "2019 Ford Focus"
// also: year, make, model, trim, fuel, color, style, engine, driveType, transmission
```

Or by VIN:

```typescript
const { data } = await spinwheel.vehicles.parseVin({ vin: "ABC18218NAB" });

data.trimDescription;  // "SE 4dr Sedan"
data.msrp;             // 25380
data.engineDriveTrain; // { engineType: "Gas", driveTrain: "FWD", transmission: "Automatic" }
// also: vin, year, make, model, trim, bodyType, domesticOrImport
```

Without a plate or VIN, build a year → make → model → trim picker:

```typescript
const { data: years } = await spinwheel.vehicles.getYears(); // ["2027", "2026", ...]
const year = Number(years[0]); // the remaining calls take `year` as a number

const { data: makes } = await spinwheel.vehicles.getMakes({ year }); // ["Acura", "Audi", ...]
const { data: models } = await spinwheel.vehicles.getModels({ year, make: "Toyota" }); // ["Camry", ...]
const { data: trims } = await spinwheel.vehicles.getTrims({ year, make: "Toyota", model: "Camry" });

// Each trim is a single-entry `{ [trimId]: trimName }` object
for (const [trimId, trimName] of trims.flatMap(Object.entries)) {
  trimId;   // "1234567"
  trimName; // "SE 4dr Sedan"
}
```

## Configuration

```typescript
new SpinwheelSDK({
  apiKey: string;    // Required — your Spinwheel API key
  sandbox?: boolean; // Optional — defaults to false (production)
  retry?: number | RetryOptions; // Optional — default ky retry for every request; overridable per call
  timeout?: number | false;      // Optional — per-attempt timeout in ms for every request, `false` to disable (ky default: 10000)
});
```

### Retry

Retry is [ky's](https://github.com/sindresorhus/ky#retry) — pass a count or a `RetryOptions` object. Set a client-wide default via the constructor, and override it per request by passing an options object as the last argument to any method:

```typescript
const spinwheel = new SpinwheelSDK({
  apiKey: "your-api-key",
  retry: { limit: 3 }, // default for all requests
});

// Override for a single call — e.g. poll the profile harder:
await spinwheel.userManagement.get({ userId }, { retry: { limit: 5 } });

// Disable retries for one call:
await spinwheel.userManagement.get({ userId }, { retry: 0 });
```

> **Note:** ky only retries idempotent methods (GET/PUT/HEAD/DELETE/OPTIONS/TRACE) by default. Retry applies out of the box to the GETs (`userManagement.get`, `vehicles.*`). The POST-based methods (`connect.*`, `debtProfile.fetch`) will not retry unless you opt in with `retry: { methods: ["post"] }` — weigh the double-submit risk before doing so.

## Response Shape

All methods return Spinwheel's standard response envelope:

```typescript
interface SpinwheelResponse<T> {
  status: {
    code: number;
    desc: string;
    messages?: Array<{ desc: string; type?: "ERROR" | "WARN" | "INFO" }>;
  };
  data: T;
}
```

```typescript
const result = await spinwheel.connect.preverifiedPhone({ ... });

if (result.status.code >= 400) {
  console.error(result.status.messages);
  return;
}

const { userId } = result.data;
```

## Type Exports

All types are exported directly from the package:

```typescript
import type {
  SpinwheelConfig,
  SpinwheelRequestOptions,
  HydratedUserData,
  UserData,
  CreditReport,
  CreditCard,
  PersonalLoan,
  AutoLoan,
  HomeLoan,
  StudentLoan,
  LiabilityType,
  CreditBureau,
  // ...and more
} from "@borrowbetter/swsdk";
```

## Development

```bash
npm install
npm run dev        # tsup watch mode
npm run build      # compile to dist/
npm run typecheck  # TypeScript check
npm run lint       # Biome lint
npm run format     # Biome format + auto-fix
npm run smoke      # Run smoke test against sandbox
```

### Smoke Test

```bash
cp .env.example .env.local
# Add SPINWHEEL_API_KEY to .env.local
npm run smoke
```

### Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Compile to `dist/` |
| `npm run dev` | Watch mode |
| `npm run smoke` | End-to-end test against sandbox |
| `npm run lint` | Biome lint check |
| `npm run format` | Biome format + auto-fix |
| `npm run typecheck` | TypeScript type check |
