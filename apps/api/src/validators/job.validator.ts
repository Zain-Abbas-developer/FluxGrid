
// import { z } from "zod";

// const jsonObjectSchema = z.record(z.string(), z.unknown());

// export const createJobSchema = z.object({
//   name: z.string().trim().min(2).max(150),
//   type: z.string().trim().min(2).max(100),
//   payload: jsonObjectSchema,
//   priority: z.number().int().min(1).max(10).default(5),
//   maxRetries: z.number().int().min(0).max(10).default(3),
//   timeout: z.number().int().min(1000).max(3600000).default(60000),
//   scheduledAt: z.iso.datetime().optional(),
// });

// export const updateJobSchema = z.object({
//   name: z.string().trim().min(2).max(150).optional(),
//   priority: z.number().int().min(1).max(10).optional(),
// }).refine(
//   (data) => Object.keys(data).length > 0,
//   { message: "At least one field is required." }
// );

// export const jobIdParamsSchema = z.object({
//   id: z.string().min(1),
// });

// export const listJobsQuerySchema = z.object({
//   page: z.coerce.number().int().min(1).default(1),
//   limit: z.coerce.number().int().min(1).max(100).default(20),
//   status: z.enum([
//     "QUEUED",
//     "PENDING",
//     "RUNNING",
//     "COMPLETED",
//     "FAILED",
//     "CANCELLED",
//   ]).optional(),
//   search: z.string().trim().max(100).optional(),
// });

// export type CreateJobInput = z.infer<typeof createJobSchema>;
// export type UpdateJobInput = z.infer<typeof updateJobSchema>;
// export type ListJobsQuery = z.infer<typeof listJobsQuerySchema>;



import { z } from "zod";

const jsonObjectSchema = z.record(
  z.string(),
  z.unknown()
);

export const createJobSchema = z.object({
  name: z.string().trim().min(2).max(150),

  type: z.string().trim().min(2).max(100),

  payload: jsonObjectSchema,

  priority: z.number()
    .int()
    .min(1)
    .max(10)
    .default(5),

  maxRetries: z.number()
    .int()
    .min(0)
    .max(10)
    .default(3),

  timeout: z.number()
    .int()
    .min(1000)
    .max(3600000)
    .default(60000),

  scheduledAt: z.iso.datetime().optional(),
});

export const updateJobSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),

  priority: z.number().int().min(1).max(10).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required.",
  }
);

export const jobIdParamsSchema = z.object({
  id: z.string().min(1),
});

export const listJobsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  status: z.enum([
    "QUEUED",
    "WAITING",
    "ACTIVE",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    "RETRYING",
    "DELAYED",
  ]).optional(),

  search: z.string().trim().max(100).optional(),
});

export type CreateJobInput =
  z.infer<typeof createJobSchema>;

export type UpdateJobInput =
  z.infer<typeof updateJobSchema>;

export type ListJobsQuery =
  z.infer<typeof listJobsQuerySchema>;
