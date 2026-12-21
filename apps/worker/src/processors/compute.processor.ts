
import type { Job as BullJob } from "bullmq";

import {
  executeFluxJob,
  type FluxJobData,
} from "./job.processor.js";

const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL ||
  "http://compute-python:8000";

export async function processComputeJob(
  bullJob: BullJob<FluxJobData>
) {
  return executeFluxJob(
    bullJob,
    async (data) => {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, data.timeoutMs || 60000);

      try {
        const response = await fetch(
          `${PYTHON_SERVICE_URL}/compute`,
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify({
              job_id: data.jobId,
              type: data.type,
              payload: data.payload,
            }),

            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            `Python service returned HTTP ${response.status}`
          );
        }

        return await response.json();
      } finally {
        clearTimeout(timeout);
      }
    }
  );
}
