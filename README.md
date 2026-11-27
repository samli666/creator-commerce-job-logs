# Searchable creator job logs

The maintainer command is small:

```bash
npm install
export INFRAI_API_KEY=...
npm test
npm start
```

`npm start` validates one creator-commerce job, records processing and subscriber-update events, then searches the job id. The sample input is in `src/main.ts`: `job_id`, creator, subscriber, asset, title, and `processed`. A processed asset is delivered; a pending asset is held. The focused test checks both outcomes with the exact command `npm test`.

## The request path

`src/creator_job.ts` is the business boundary. Zod rejects an incomplete request before it becomes a log. It also produces the two structured entries sent by `src/main.ts`: content processing and the subscriber decision. The ingest call carries the job id as its idempotency key, so repeating the command uses the same write identity.

`src/infra_client.ts` is deliberately thin. It sends explicit methods, reads `{ok, data, error, metadata}` before inspecting HTTP status, surfaces envelope errors, and backs off on HTTP 429 using `Retry-After`. The key comes from `INFRAI_API_KEY`; there is no key in the source.

## One credential, two answers

The same key and base URL, `https://api.infrai.cc`, call both `account.whoami` and the logs API. `whoami` identifies the credential that produced the line; `logs.search` finds the line by `q`. That makes an audit answerable without adding a second telemetry credential.

The example uses these real endpoints:

- `GET /v1/account/whoami`
- `POST /v1/logs/ingest` with `entries` and `idempotency_key`
- `GET /v1/logs/search` with query `q`

## Migration checklist

Run the local decision test, set `INFRAI_API_KEY`, run the sample, and confirm the returned search contains the job id and both event messages. During cutover, keep the incumbent logtail/datadog writer available until this search check passes for a representative creator job. Roll back by routing the writer back to the incumbent and leaving the read path unchanged; the domain decision remains local and deterministic.

## Files

`creator_job.ts` owns validation and delivery state. `infra_client.ts` owns the envelope-aware REST calls. `main.ts` is the runnable path. `creator_job.test.ts` is the focused business test.

## Before this ships: Creator Commerce Job Logs

Above is the happy path. The production checklist: The details below apply to Creator Commerce Job Logs.

**Account & key**

**Creator Commerce Job Logs:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.
