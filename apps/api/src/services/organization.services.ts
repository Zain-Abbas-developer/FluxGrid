// import { organizationRepository } from "../repositories/organization.repository.js";
// import { userRepository } from "../repositories/user.repository.js";
// import { AppError } from "../errors/AppError.js";
// import { ERROR_CODES } from "../errors/error.code.js";

// interface OrganizationActor {
//   id: string;
//   role: string;
//   organizationId: string | null;
// }

// export class OrganizationService {
//   private assertOrganizationAccess(
//     actor: OrganizationActor,
//     organizationId: string
//   ) {
//     if (actor.role === "SUPER_ADMIN") return;

//     if (
//       actor.role !== "ORG_ADMIN" ||
//       !actor.organizationId ||
//       actor.organizationId !== organizationId
//     ) {
//       throw new AppError(
//         "You do not have permission to access this organization",
//         403,
//         ERROR_CODES.FORBIDDEN
//       );
//     }
//   }

//   async getMyOrganization(actor: OrganizationActor) {
//     if (actor.role !== "ORG_ADMIN" || !actor.organizationId) {
//       throw new AppError(
//         "Organization administrator access required",
//         403,
//         ERROR_CODES.FORBIDDEN
//       );
//     }

//     const organization = await organizationRepository.findByIdForTenant(
//       actor.organizationId
//     );

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async updateMyOrganization(
//     actor: OrganizationActor,
//     data: {
//       name?: string;
//       description?: string;
//       settings?: {
//         timezone?: string;
//         notificationsEnabled?: boolean;
//       };
//     }
//   ) {
//     if (actor.role !== "ORG_ADMIN" || !actor.organizationId) {
//       throw new AppError(
//         "Organization administrator access required",
//         403,
//         ERROR_CODES.FORBIDDEN
//       );
//     }

//     const organization = await organizationRepository.updateByIdForTenant(
//       actor.organizationId,
//       data
//     );

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async getOrganizationForActor(
//     id: string,
//     actor: OrganizationActor
//   ) {
//     this.assertOrganizationAccess(actor, id);
//     return this.getOrganization(id);
//   }

//   async updateOrganizationForActor(
//     id: string,
//     data: {
//       name?: string;
//       description?: string;
//       settings?: {
//         timezone?: string;
//         notificationsEnabled?: boolean;
//       };
//     },
//     actor: OrganizationActor
//   ) {
//     this.assertOrganizationAccess(actor, id);
//     return this.updateOrganization(id, data);
//   }

//   async createOrganization(data: {
//     name: string;
//     slug: string;
//     ownerId: string;
//   }) {
//     const owner = await userRepository.findById(data.ownerId);

//     if (!owner) {
//       throw new AppError(
//         "Organization owner not found",
//         404,
//         ERROR_CODES.NOT_FOUND
//       );
//     }

//     const existing = await organizationRepository.findBySlug(data.slug);

//     if (existing) {
//       throw new AppError(
//         "Organization slug already exists",
//         409,
//         ERROR_CODES.CONFLICT
//       );
//     }

//     return organizationRepository.create({
//       ...data,
//       status: "PENDING",
//     });
//   }

//   async getOrganization(id: string) {
//     const organization = await organizationRepository.findById(id);

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async getOrganizations(options: {
//     page?: number;
//     limit?: number;
//     status?: string;
//     plan?: string;
//     search?: string;
//   }) {
//     return organizationRepository.findAll(options);
//   }

//   async updateOrganization(
//     id: string,
//     data: {
//       name?: string;
//       description?: string;
//       settings?: {
//         timezone?: string;
//         notificationsEnabled?: boolean;
//       };
//     }
//   ) {
//     const organization = await organizationRepository.updateById(id, data);

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async updateOrganizationStatus(
//     id: string,
//     status: "ACTIVE" | "SUSPENDED" | "PENDING" | "CANCELLED"
//   ) {
//     const organization = await organizationRepository.updateById(
//       id,
//       { status }
//     );

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async updatePlan(
//     id: string,
//     plan: "FREE" | "STARTER" | "PRO" | "ENTERPRISE"
//   ) {
//     const organization = await organizationRepository.updateById(
//       id,
//       { plan }
//     );

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     return organization;
//   }

//   async getUsage(id: string) {
//     const organization = await this.getOrganization(id);

//     return {
//       plan: organization.plan,
//       limits: organization.limits,
//       usage: organization.usage,
//     };
//   }

//   async deleteOrganization(id: string) {
//     const organization = await organizationRepository.findById(id);

//     if (!organization) {
//       throw new AppError(
//         "Organization not found",
//         404,
//         ERROR_CODES.ORGANIZATION_NOT_FOUND
//       );
//     }

//     if ((organization.usage?.activeJobs ?? 0) > 0) {
//       throw new AppError(
//         "Organization has active jobs",
//         409,
//         ERROR_CODES.CONFLICT
//       );
//     }

//     await organizationRepository.updateById(id, {
//       status: "CANCELLED",
//     });

//     return {
//       message: "Organization cancelled successfully",
//     };
//   }
// }

// export const organizationService = new OrganizationService();


import { organizationRepository } from "../repositories/organization.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

interface OrganizationActor {
  id: string;
  role: string;
  organizationId?: string | null;
}

type UpdateOrgData = {
  name?: string;
  description?: string;
  settings?: {
    timezone?: string;
    notificationsEnabled?: boolean;
  };
};

type OrgStatus = "ACTIVE" | "SUSPENDED" | "PENDING" | "CANCELLED";
type OrgPlan = "FREE" | "STARTER" | "PRO" | "ENTERPRISE";

type ListOptions = {
  page?: number;
  limit?: number;
  status?: string;
  plan?: string;
  search?: string;
};

export class OrganizationService {
  // -----------------------------------------------------------------
  // Access helpers
  // -----------------------------------------------------------------
  private assertOrganizationAccess(
    actor: OrganizationActor,
    organizationId: string
  ) {
    if (actor.role === "SUPER_ADMIN") return;

    if (
      actor.role !== "ORG_ADMIN" ||
      !actor.organizationId ||
      actor.organizationId !== organizationId
    ) {
      throw new AppError(
        "You do not have permission to access this organization",
        403,
        ERROR_CODES.FORBIDDEN
      );
    }
  }

  private requireOrgAdmin(actor: OrganizationActor): string {
    if (actor.role !== "ORG_ADMIN" || !actor.organizationId) {
      throw new AppError(
        "Organization administrator access required",
        403,
        ERROR_CODES.FORBIDDEN
      );
    }
    return actor.organizationId;
  }

  // -----------------------------------------------------------------
  // "Me" endpoints — always scoped to caller's own org
  // -----------------------------------------------------------------
  async getMyOrganization(actor: OrganizationActor) {
    const orgId = this.requireOrgAdmin(actor);

    const organization = await organizationRepository.findByIdForTenant(
      orgId
    );

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async updateMyOrganization(
    actor: OrganizationActor,
    data: UpdateOrgData
  ) {
    const orgId = this.requireOrgAdmin(actor);

    const organization = await organizationRepository.updateByIdForTenant(
      orgId,
      data
    );

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  // -----------------------------------------------------------------
  // Actor-aware entry points (used by controller)
  // -----------------------------------------------------------------
  async getOrganizationForActor(id: string, actor: OrganizationActor) {
    this.assertOrganizationAccess(actor, id);
    return this.getOrganization(id);
  }

  async updateOrganizationForActor(
    id: string,
    data: UpdateOrgData,
    actor: OrganizationActor
  ) {
    this.assertOrganizationAccess(actor, id);
    return this.updateOrganization(id, data);
  }

  async updateOrganizationStatusForActor(
    id: string,
    status: OrgStatus,
    actor: OrganizationActor
  ) {
    this.assertOrganizationAccess(actor, id);
    return this.updateOrganizationStatus(id, status);
  }

  async updatePlanForActor(
    id: string,
    plan: OrgPlan,
    actor: OrganizationActor
  ) {
    this.assertOrganizationAccess(actor, id);
    return this.updatePlan(id, plan);
  }

  async getUsageForActor(id: string, actor: OrganizationActor) {
    this.assertOrganizationAccess(actor, id);
    return this.getUsage(id);
  }

  async deleteOrganizationForActor(id: string, actor: OrganizationActor) {
    this.assertOrganizationAccess(actor, id);
    return this.deleteOrganization(id);
  }

  async getOrganizationsForActor(
    options: ListOptions,
    actor: OrganizationActor
  ) {
    if (actor.role === "SUPER_ADMIN") {
      return organizationRepository.findAll(options);
    }

    if (actor.role !== "ORG_ADMIN" || !actor.organizationId) {
      throw new AppError(
        "Organization administrator access required",
        403,
        ERROR_CODES.FORBIDDEN
      );
    }

    return organizationRepository.findAll({
      ...options,
      organizationId: actor.organizationId,
    });
  }

  // -----------------------------------------------------------------
  // Core operations (no authz — only call from actor-aware wrappers,
  // or from trusted internal callers such as seed/admin scripts)
  // -----------------------------------------------------------------
  async createOrganization(data: {
    name: string;
    slug: string;
    ownerId: string;
  }) {
    const owner = await userRepository.findById(data.ownerId);

    if (!owner) {
      throw new AppError(
        "Organization owner not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    const existing = await organizationRepository.findBySlug(data.slug);

    if (existing) {
      throw new AppError(
        "Organization slug already exists",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return organizationRepository.create({
      ...data,
      status: "PENDING",
    });
  }

  async getOrganization(id: string) {
    const organization = await organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async getOrganizations(options: ListOptions) {
    return organizationRepository.findAll(options);
  }

  async updateOrganization(id: string, data: UpdateOrgData) {
    const organization = await organizationRepository.updateById(id, data);

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async updateOrganizationStatus(id: string, status: OrgStatus) {
    const organization = await organizationRepository.updateById(id, {
      status,
    });

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async updatePlan(id: string, plan: OrgPlan) {
    const organization = await organizationRepository.updateById(id, {
      plan,
    });

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async getUsage(id: string) {
    const organization = await this.getOrganization(id);

    return {
      plan: organization.plan,
      limits: organization.limits,
      usage: organization.usage,
    };
  }

  async deleteOrganization(id: string) {
    const organization = await organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    if ((organization.usage?.activeJobs ?? 0) > 0) {
      throw new AppError(
        "Organization has active jobs",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    await organizationRepository.updateById(id, {
      status: "CANCELLED",
    });

    return {
      message: "Organization cancelled successfully",
    };
  }
}

export const organizationService = new OrganizationService();