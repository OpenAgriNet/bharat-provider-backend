<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="200" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Installation

Use **Node.js 26**, matching both Docker build and runtime stages.

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
## Advisory search (`knowledge-advisory`)

`POST /mobility/search` with category `knowledge-advisory` searches advisory chunks that docs-pipeline writes to Qdrant (`document_kind=advisory`).

| Variable | Default | Purpose |
|---|---|---|
| `ADVISORY_BACKEND` | `qdrant` | Advisory is served from Qdrant. Set `marqo` to fall back to the legacy Marqo path. |
| `ADVISORY_QDRANT_COLLECTION_NAME` | `QDRANT_COLLECTION_NAME` | Collection holding advisory chunks (sandbox: `document-data`; production: the PROD collection). |
| `ADVISORY_QDRANT_TOP_K` | `5` | Maximum advisory entries returned (best chunk per advisory entry). |
| `ADVISORY_DEFAULT_SEASON` | _(empty)_ | Preferred season (for example `Rabi`), a soft ranking preference only: matching advisories rank first, others are still returned. When empty, the `season` search tag is used if sent; otherwise there is no season preference. |
| `DOCS_PIPELINE_URL` | _(empty)_ | docs-pipeline API base URL. When set, every advisory answer is reported to `POST {url}/advisory/retrievals` (question + returned chunks with `pop_id`) for per-POP_ID usage metrics. Fire-and-forget; empty = off. |
| `DOCS_PIPELINE_API_KEY` | _(empty)_ | docs-pipeline `WEBHOOK_API_KEY`, sent as `x-api-key` on that report. |

Optional request parameters go in `message.intent.item.tags`, in a tag group with code `search_params` (the query stays in `item.descriptor.name`):

| Tag code | Effect |
|---|---|
| `crop` | Exact-match filter on the stored crop name (case and Hindi aliases are normalized, for example `wheat` or `गेहूं` becomes `Wheat`). |
| `district` | Location filter. The source data has no location field yet, so the district query returns nothing and the crop-level results are used (`location-status: location_not_applied`). Both queries run in parallel on one embedding. |
| `days_after_sowing` | Integer. Advisories whose `start_period`..`end_period` range contains it rank first (soft preference). |
| `season` | Used as the preferred season only when `ADVISORY_DEFAULT_SEASON` is empty (soft preference). |
| `top_k` | Maximum entries returned, 1 to 20. |

The `search-context` tags in the reply add `location-status` (`not_requested`, `location_matched`, `location_not_applied`, `no_match`), `has-day-range` and `days-matched`.

Uses the same `QDRANT_URL`, `QDRANT_API_KEY` and embedding setup (`HF_HOME`) as scheme search. The reply is `on_search` with `chunk-details` tags `title, crop, section, score, doc_id, chunk_id, source, text`; `text` ends with a `Source: <institute>, <creator>` line.

## About

ICAR Reference App

Icar provider service is reference app for adding contents related to vistaar network. Provider can register themselves and add their contents to this app. Provider can create/read/update/delete their contents.

## API Integrations

### Kisan Help Center (KHC) grievances

The `khc-agri` provider supports new and existing farmers. Registration follows
**send OTP -> verify OTP -> collect/confirm grievance details -> create grievance**.
Status lookup uses a separate **grievance number -> send status OTP -> verify OTP
and return status** flow. It never asks for a mobile number.

Set these variables in the provider backend environment (not the browser):

```dotenv
KHC_BASE_URL=https://uat.dritm.com/khc/api/api
KHC_API_KEY=<key supplied securely by KHC>
```

The key is sent as `Authorization: ApiKey <key>`. Do not include the `ApiKey`
prefix in `KHC_API_KEY`. The UAT host sends real SMS; production requires a
separate base URL and key. No cookie copied from a browser is needed.

### KHC master data cache

The grievance-tree response supplies the KHC category/sub-category catalogue,
including IDs and parent-child relationships. The chat LLM matches complaints
semantically against those returned values; there is no complaint synonym table.
The existing `suggested` field remains an optional lexical hint for API
compatibility. Its absence does not mean the farmer must select from a menu.

Reference lists (states, districts, sub-districts, villages, schemes, categories,
sub-categories) are cached in Postgres. Lookups read the DB first and fall back to the
KHC API when a list is missing, too old, or the DB is down; stale data is served if the API
is also down. Two cron jobs keep it warm, each remembered in `khc_sync_job` so restarting
the provider does not call KHC again:

| Data | Cron (default) | Refreshed when older than | Trusted by lookups for |
| --- | --- | --- | --- |
| Schemes, categories, sub-categories | 1st of every month, 00:00 | 25 days | 35 days |
| States, districts, sub-districts, villages | 1st of Jan/Apr/Jul/Oct, 00:30 | 85 days | 100 days |

The location job runs 30 minutes after the other because they share one lock.

Like the mandi cache, it needs no setup script: the `khc_*` tables are created at startup
in the database the provider already uses (`IMD_DB_*`). Nothing to configure; override
only if the cache should live elsewhere. Without DB settings everything still works
through the API.

```dotenv
# KHC_DB_HOST= KHC_DB_PORT= KHC_DB_NAME= KHC_DB_USER= KHC_DB_PASSWORD= KHC_DB_SSL=   (default: IMD_DB_*)
# KHC_MASTER_DB_ENABLED=false       # turn the cache off
# KHC_MASTER_MAX_AGE_DAYS=35            # schemes/categories: how long reads trust a stored list
# KHC_MASTER_LOCATION_MAX_AGE_DAYS=100  # places: same
# KHC_SYNC_REFRESH_DAYS=25              # schemes/categories: the cron re-fetches lists older than this
# KHC_SYNC_LOCATION_REFRESH_DAYS=85     # places: same (keep both below their cron gap)
# KHC_SYNC_ENABLED=false            # turn the cron off
# KHC_SYNC_ON_START=true            # at startup, run a job only if it has not finished in the last 25 days
# KHC_SYNC_ON_START=force           # always run at startup (e.g. to load the remaining villages)
# KHC_SYNC_GRIEVANCE_CRON="0 0 0 1 * *"   KHC_SYNC_LOCATION_CRON="0 30 0 1 */3 *"   # seconds first
# KHC_VILLAGE_BATCH=10000           # sub-districts whose villages load per run (default loads all, ~7000 exist)
```

OTP limits (per mobile number, in memory per provider instance; override with env):
a new OTP cannot be sent within 30 seconds of the last (`KHC_OTP_RESEND_SECONDS`), at most 3
per hour (`KHC_OTP_MAX_SENDS_PER_HOUR`), and a wrong OTP gets 5 tries before a new OTP is
needed (`KHC_OTP_MAX_ATTEMPTS`). Blocked requests return the `rate_limited` result with a
plain message the bot repeats to the farmer.

Two extra `/mobility/init` request types use the cache:

| `request_type` | Inputs | Result tag |
| --- | --- | --- |
| `find_location` | `name`; optional `state_name`/`state_id`, `district_name`/`district_id` | `khc_location`: matches with state, district, block and village ids; `needs` says what to ask next when nothing matched |
| `grievance_tree` | `state_name` or `state_id`; optional `scheme_name` | `khc_grievance_tree`: the state's schemes, or the named scheme's categories with sub-categories |

Villages not reached by the cron are cached the first time someone asks for them. To
run the DB tests: `KHC_TEST_DB_HOST=... KHC_TEST_DB_NAME=... KHC_TEST_DB_USER=...
KHC_TEST_DB_PASSWORD=... npx jest src/services/khc`.

Beckn requests use `provider.id = khc-agri`, item `khc-grievance`, and flat
`message.order.fulfillments[0].customer.person.tags`:

| Endpoint | `request_type` | Inputs |
| --- | --- | --- |
| `/mobility/init` | `get_otp` | `farmerMobileNumber` |
| `/mobility/init` | `verify_otp` | `farmerMobileNumber`, `otp` |
| `/mobility/init` | `get_reference` | `reference_type`, optional `parent_id`, `name`, `page` |
| `/mobility/init` | `create_grievance` | Verified mobile, creation fields below, `confirmed=true` |
| `/mobility/status` | Not required | `grievanceNo`, preserved with slashes/leading zeros |

Sending, verifying and creating must share `context.transaction_id`. Verification
is bound to that transaction and mobile, and expires locally after five minutes.
The verification response determines `isRegistered`; a caller cannot bypass the
new-farmer requirements by claiming to be registered. OTPs, upstream login tokens
and cookies are never echoed in Beckn responses. Login tokens are not retained:
the grievance API uses the API key; the provider separately enforces verified
mobile ownership. Resending OTP invalidates earlier local verification.

Verification state is in memory, like the existing AIF session store: restarting
requires a fresh OTP. Use Redis/shared state before deploying multiple replicas.

Creation fields are `externalReferenceNo`, `farmerMobileNumber`,
`farmerLanguage`, `stateId`, `villageId`, `scheme`, `division`,
`problemCategory`, `problemSubCategory`, and `farmerText`. New farmers additionally
require `farmerName` and `gender` (`M`, `F`, `O`). Existing farmers do not need those
details again. IDs are sent as numbers. State/village IDs are LGD codes, but choose
them through KHC's hierarchy. The grievance location may differ from home address.
The chat agent reuses a stated grievance location or, when available, permitted
browser coordinates via reverse geocoding and these reference APIs. Without usable
coordinates it asks for location details; coordinates are never treated as IDs.

Reference types: `states`; `districts` (parent state); `sub-districts` (district);
`villages` (sub-district); `schemes` (state); `categories` (scheme);
`sub-categories` (category). Pick `division` from the same scheme row. Reference
results can be filtered by name and are paged locally, 50 rows per page. No example
IDs are used as defaults. Upstream requests are not automatically retried.

Name filtering uses case-insensitive, whitespace-insensitive substring matching:
`uttarpradesh` matches `Uttar Pradesh`. Original names/IDs and all ambiguous
matches are preserved; no fuzzy spelling correction or ID guessing is used.

The chat tool derives a stable `externalReferenceNo` from the conversation and
confirmed grievance fields. Per the KHC guide, resending the same reference returns
the existing grievance instead of creating another. After a timeout or malformed
creation response, do not blindly submit a new reference; verify with KHC first.

Status follows the KHC **28 October 2026 Grievance Status with OTP** guide.
Both steps use Beckn `/status`, provider `khc-agri`, item `khc-grievance`, with
inputs in customer person tags:

| `request_type` | Required tags | Upstream call | Result code |
| --- | --- | --- | --- |
| `get_status_otp` | `grievanceNo` | `POST /v1/state/grievances/check-status?grievanceNo=<encoded number>` (no body) | `status_otp_sent` |
| `verify_status_otp` | `grievanceNo`, `otp` (six-digit string) | `POST /v1/state/grievances/verify-otp` with JSON `{ "grievanceNo": "...", "otp": "..." }` | `grievance_status` |

These paths are relative to the existing `KHC_BASE_URL`, which already includes
the API prefix; do not add another `/api`. Both calls use ApiKey authorization.
The send response has `status` and `message`, without `data`. Only verification
returns grievance details. The old direct GET status endpoint is no longer used.

Both status operations validate `grievanceNo` before calling KHC: two ASCII letters,
a nonempty numeric middle section and a positive digit-only sequence separated by
slashes, for example `BR/240926/1` or `JK/2310261/1`, with at most 100 characters
after trimming. The prefix is
uppercased and leading zeros are preserved, including in the resend-limit key.
Zero-only sequences, malformed values and non-string tags return `invalid_request`
without sending SMS. The OAN agent converts regional digits before forwarding.
Only the structure is checked locally, not the middle section's length, calendar
validity or grievance existence. `grievanceNo` is assigned by the KHC creation API
and passed through unchanged, not calculated from the state/date by this provider.
The caller's separate `externalReferenceNo` must not be used as the status ID.
OTP verification continues to require exactly six digits.

KHC sends the OTP to the mobile registered on the grievance and enforces its
five-minute lifetime, single use and invalidation on resend. No registration
session/token is created or reused for status. Incorrect OTPs can be corrected
until expiry; expired or used OTPs require another send. Do not automatically retry
either POST. The existing send-limit settings also apply per grievance number
(separate from registration's per-mobile limits); registration's five-attempt
verification limit does not apply to status.

Verified results preserve grievance/external reference numbers, status, current
level, date, internal history/escalation IDs and JSON-encoded `address` and
`escalationHistory` tags, including officer comments and nullable nested fields.
Missing optional fields are omitted. OTPs and request fulfillments are never echoed.
A missing grievance returns `not_found`, no registered mobile returns `invalid_mobile`,
and wrong/expired/used OTPs return `invalid_otp`. Authentication failures return
`configuration_error`; SMS/transport failures return `upstream_error`.
For HTTP 400, the documented `grievanceNo is required` and `otp is required`
messages produce field-specific explanations. An unidentified verification
validation error is not labeled an incorrect ID or OTP. Unknown upstream messages
are not echoed, so diagnostics cannot leak secrets. HTTP 404 asks the farmer to
recheck the grievance ID in the registered-mobile SMS; HTTP 401 OTP errors retain
the documented "invalid or expired" ambiguity instead of guessing the cause.

Run focused tests:

```bash
npm test -- --runInBand --runTestsByPath src/services/khc/khc.service.spec.ts
```

This service includes the following API integrations:

- **PM Kisan Installment Check** - Check PM Kisan installment status and beneficiary details
- **Scheme Information** - Retrieve information about various agricultural schemes
- **PMFBY Status Check** - Check Pradhan Mantri Fasal Bima Yojana (PMFBY) policy and claim status
- **Weather Forecast** - Get weather forecast data from IMD (Indian Meteorological Department) based on GPS coordinates
- **Grievance** - Handle and process grievance-related requests

### AgriStack synchronous DPE gateway

Categories A/B/C use `https://ufsi.agristack.gov.in/gateway/seek`. Beckn search item
tags must include `farmerId` and `stateLgdCode` from the consented login callback;
B/C also require `season` and `year`. The provider sends the state as
`X-State-LGD-Code` and sends exactly `frCentralId` (A) or
`frCentralId`, `season`, `year` (B/C) in `query_param`.

Configure these environment variables:

- `AGRISTACK_USERNAME`, `AGRISTACK_PASSWORD`: onboarded token credentials.
- `AGRISTACK_SENDER_ID`: onboarded AIU identifier.
- `AGRISTACK_PRIVATE_KEY_PATH`: path to a securely mounted RSA private-key PEM.
  Defaults to `private_key.pem` relative to the server working directory.
  Containers must mount the file at runtime; key files are excluded from the
  Docker build context.
- Optional overrides: `AGRISTACK_TOKEN_URL`, `AGRISTACK_CLIENT_ID`,
  `AGRISTACK_SEEK_URL`, `AGRISTACK_RECEIVER_ID`, `AGRISTACK_SIGNATURE`,
  `AGRISTACK_SERVICE_ID_CATEGORY_A`, `AGRISTACK_SERVICE_ID_CATEGORY_B`,
  `AGRISTACK_SERVICE_ID_CATEGORY_C`. Receiver ID and signature default to empty.
  Remove any old state-specific `AGRISTACK_SEEK_URL` override when migrating.

Register the **matching** RSA public key (X.509 SubjectPublicKeyInfo, at least
2048 bits) against the sender ID with AgriStack. The public key is used upstream
to encrypt, not locally to decrypt. Keep the private key server-side, restrict its
file permissions, and never commit key files. The provider unwraps `encrypted_key`
with RSA-OAEP/SHA-256, then decrypts `encrypted_data` with AES-256-GCM and verifies
`auth_tag` before parsing the returned array. Unsupported encryption, malformed
payloads, missing/wrong keys and authentication failures return an error catalog;
they do not return a success-shaped empty result.

AgriStack Category A/B/C calls no longer write API audit details to PostgreSQL.
The provider no longer creates or inserts into `agristack_api_audit`, and
`AGRISTACK_AUDIT_TABLE` is no longer used. Existing audit tables and records are
left untouched. Application logging and the chat API's Redis caching are unchanged.

Run focused tests:
`npm test -- --runInBand --runTestsByPath src/services/agristack/agristack.service.spec.ts`.

Steps to install this app.

1. Git clone https://github.com/tekdi/icar-provider-service.git

2. cd icar-provider-service

3. npm install

4. npm run start

5. run http://localhost:3000 on your browser to test the app is running

6. Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Then edit `.env` file with your actual configuration values. See `.env.example` for all required environment variables including:

- Hasura Configuration
- AWS S3 Configuration
- Database Configuration (for Weather Forecast)
- API Keys and Tokens
- Email Service Configuration

7. Restart the server: npm run start
