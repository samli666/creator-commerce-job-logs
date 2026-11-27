import assert from "node:assert/strict";
import { decideDelivery } from "./creator_job.ts";

assert.deepEqual(decideDelivery({ job_id: "job-7", creator_id: "creator-2", subscriber_id: "sub-4", asset_id: "asset-9", title: "Studio cut", processed: true }), { status: "delivered", reason: "content-processing-complete" });
assert.deepEqual(decideDelivery({ job_id: "job-8", creator_id: "creator-2", subscriber_id: "sub-4", asset_id: "asset-10", title: "Draft", processed: false }), { status: "held", reason: "content-processing-pending" });
console.log("creator delivery decision test passed");
