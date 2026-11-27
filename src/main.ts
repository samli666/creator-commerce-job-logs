import { InfraiClient } from "./infra_client.ts";
import { creatorJobSchema, logEntries, decideDelivery } from "./creator_job.ts";

const sample = creatorJobSchema.parse({
  job_id: process.env.CREATOR_JOB_ID ?? "creator-job-local",
  creator_id: process.env.CREATOR_ID ?? "creator-local",
  subscriber_id: process.env.SUBSCRIBER_ID ?? "subscriber-local",
  asset_id: process.env.ASSET_ID ?? "asset-local",
  title: process.env.CONTENT_TITLE ?? "Subscriber preview",
  processed: process.env.CONTENT_PROCESSED !== "false"
});

const client = new InfraiClient();
const identity = await client.whoami();
const decision = decideDelivery(sample);
await client.ingest(logEntries(sample), sample.job_id);
const found = await client.search(sample.job_id);
console.log(JSON.stringify({ key_id: identity?.key_id, job_id: sample.job_id, decision, search: found }, null, 2));
