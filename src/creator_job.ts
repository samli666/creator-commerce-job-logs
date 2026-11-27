import { z } from "zod";

export const creatorJobSchema = z.object({
  job_id: z.string().min(1),
  creator_id: z.string().min(1),
  subscriber_id: z.string().min(1),
  asset_id: z.string().min(1),
  title: z.string().min(1),
  processed: z.boolean()
});

export type CreatorJob = z.infer<typeof creatorJobSchema>;

export function decideDelivery(input: unknown): { status: "delivered" | "held"; reason: string } {
  const job = creatorJobSchema.parse(input);
  return job.processed
    ? { status: "delivered", reason: "content-processing-complete" }
    : { status: "held", reason: "content-processing-pending" };
}

export function logEntries(input: unknown) {
  const job = creatorJobSchema.parse(input);
  const decision = decideDelivery(job);
  return [
    { event_id: `${job.job_id}:processed`, level: "info", message: "creator content processed", context: { job_id: job.job_id, creator_id: job.creator_id, asset_id: job.asset_id, processed: job.processed } },
    { event_id: `${job.job_id}:subscriber`, level: "info", message: "subscriber update decided", context: { job_id: job.job_id, subscriber_id: job.subscriber_id, delivery_status: decision.status, reason: decision.reason } }
  ];
}
