
import type { Job as BullJob } from "bullmq";

import {
  executeFluxJob,
  type FluxJobData,
} from "./job.processor.js";

export async function processDataJob(
  bullJob: BullJob<FluxJobData>
) {
  return executeFluxJob(
    bullJob,
    async (data) => {
      console.log("Data job payload:", data.payload);

      // Integration placeholder.
      // Add data transformation/processing logic here.

      return {
        success: true,
        message: "Data processor executed",
        jobId: data.jobId,
        processed: false,
      };
    }
  );
}
