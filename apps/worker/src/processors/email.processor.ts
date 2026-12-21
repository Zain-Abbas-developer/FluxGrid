
import type { Job as BullJob } from "bullmq";

import {
  executeFluxJob,
  type FluxJobData,
} from "./job.processor.js";

export async function processEmailJob(
  bullJob: BullJob<FluxJobData>
) {
  return executeFluxJob(
    bullJob,
    async (data) => {
      console.log("Email job payload:", data.payload);

      // Integration placeholder.
      // Connect your email provider here.

      return {
        success: true,
        message: "Email processor executed",
        jobId: data.jobId,
        providerConfigured: false,
      };
    }
  );
}
