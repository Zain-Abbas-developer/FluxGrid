
import { workflowRepository } from "../repositories/workflow.repository.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

import type {
  CreateWorkflowData,
  UpdateWorkflowData,
} from "../repositories/workflow.repository.js";

function validateSteps(
  steps: NonNullable<CreateWorkflowData["steps"]>
) {
  const ids = new Set<string>();

  for (const step of steps) {
    if (ids.has(step.stepId)) {
      throw new AppError(
        `Duplicate workflow step: ${step.stepId}`,
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }

    ids.add(step.stepId);
  }

  for (const step of steps) {
    for (const dependency of step.dependencies ?? []) {
      if (!ids.has(dependency)) {
        throw new AppError(
          `Unknown dependency: ${dependency}`,
          400,
          ERROR_CODES.VALIDATION_ERROR
        );
      }

      if (dependency === step.stepId) {
        throw new AppError(
          "A workflow step cannot depend on itself",
          400,
          ERROR_CODES.VALIDATION_ERROR
        );
      }
    }
  }

  const graph = new Map<string, string[]>(
    steps.map((step) => [
      step.stepId,
      step.dependencies ?? [],
    ])
  );

  const visiting = new Set<string>();
  const visited = new Set<string>();

  const visit = (id: string): boolean => {
    if (visiting.has(id)) return false;
    if (visited.has(id)) return true;

    visiting.add(id);

    for (const dependency of graph.get(id) ?? []) {
      if (!visit(dependency)) return false;
    }

    visiting.delete(id);
    visited.add(id);

    return true;
  };

  for (const id of ids) {
    if (!visit(id)) {
      throw new AppError(
        "Circular workflow dependency detected",
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }
  }
}

export class WorkflowService {
  async createWorkflow(data: CreateWorkflowData) {
    validateSteps(data.steps ?? []);

    return workflowRepository.create(data);
  }

  async getWorkflow(id: string, organizationId: string) {
    const workflow =
      await workflowRepository.findByIdAndOrganization(
        id,
        organizationId
      );

    if (!workflow) {
      throw new AppError(
        "Workflow not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    return workflow;
  }

  async getWorkflows(options: {
    organizationId: string;
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) {
    return workflowRepository.findAll(options);
  }

  async updateWorkflow(
    id: string,
    organizationId: string,
    data: UpdateWorkflowData
  ) {
    if (data.steps) {
      validateSteps(data.steps);
    }

    const workflow = await workflowRepository.findByIdAndOrganization(
      id,
      organizationId
    );

    if (!workflow) {
      throw new AppError(
        "Workflow not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    if (workflow.status === "ACTIVE") {
      throw new AppError(
        "Pause workflow before editing its configuration",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    const updated =
      await workflowRepository.updateByIdAndOrganization(
        id,
        organizationId,
        data
      );

    if (!updated) {
      throw new AppError(
        "Workflow update failed",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return updated;
  }

  async activateWorkflow(id: string, organizationId: string) {
    const workflow = await workflowRepository.updateStatus(
      id,
      organizationId,
      "DRAFT",
      "ACTIVE"
    );

    if (!workflow) {
      throw new AppError(
        "Workflow cannot be activated",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return workflow;
  }

  async pauseWorkflow(id: string, organizationId: string) {
    const workflow = await workflowRepository.updateStatus(
      id,
      organizationId,
      "ACTIVE",
      "PAUSED"
    );

    if (!workflow) {
      throw new AppError(
        "Workflow cannot be paused",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return workflow;
  }

  async archiveWorkflow(id: string, organizationId: string) {
    const workflow = await workflowRepository.updateStatus(
      id,
      organizationId,
      "PAUSED",
      "ARCHIVED"
    );

    if (!workflow) {
      throw new AppError(
        "Workflow cannot be archived",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return workflow;
  }

  async deleteWorkflow(id: string, organizationId: string) {
    const workflow =
      await workflowRepository.deleteByIdAndOrganization(
        id,
        organizationId
      );

    if (!workflow) {
      throw new AppError(
        "Workflow cannot be deleted",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return {
      message: "Workflow deleted successfully",
    };
  }
}

export const workflowService = new WorkflowService();
