import { z } from 'zod';

const workflowStepSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(150),
  type: z.string().trim().min(1).max(100),
  config: z.record(z.string(), z.unknown()).default({}),
  dependsOn: z.array(z.string()).default([]),
});

export const createWorkflowSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  steps: z.array(workflowStepSchema).min(1).max(100),
});

export const updateWorkflowSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    steps: z.array(workflowStepSchema).min(1).max(100).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required.' });

export const updateWorkflowStatusSchema = z.object({
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']),
});

export const workflowIdParamsSchema = z.object({
  id: z.string().min(1),
});

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;
