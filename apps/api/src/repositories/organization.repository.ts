// import { OrganizationModel } from "../models/organization.model.js";

// export interface CreateOrganizationData {
//   name: string;
//   slug: string;
//   ownerId: string;
//   description?: string;
//   plan?: string;
//   status?: string;
// }

// export interface UpdateOrganizationData {
//   name?: string;
//   description?: string;
//   status?: string;
//   plan?: string;
//   limits?: {
//     maxJobsPerDay?: number;
//     maxConcurrentJobs?: number;
//     maxUsers?: number;
//     maxStorageMB?: number;
//   };
//   settings?: {
//     timezone?: string;
//     notificationsEnabled?: boolean;
//   };
// }

// export class OrganizationRepository {


//   async findByIdForTenant(organizationId: string) {
//     return OrganizationModel.findById(organizationId);
//   }

//   async updateByIdForTenant(
//     organizationId: string,
//     data: UpdateOrganizationData
//   ) {
//     return OrganizationModel.findByIdAndUpdate(
//       organizationId,
//       { $set: data },
//       { new: true, runValidators: true }
//     );
//   }


//   async create(data: CreateOrganizationData) {
//     return OrganizationModel.create(data as any);
//   }

//   async findById(id: string) {
//     return OrganizationModel.findById(id);
//   }

//   async findBySlug(slug: string) {
//     return OrganizationModel.findOne({
//       slug: slug.toLowerCase(),
//     });
//   }

//   async findByOwner(ownerId: string) {
//     return OrganizationModel.find({
//       ownerId,
//     }).sort({ createdAt: -1 });
//   }

//   async findAll(options: {
//     page?: number;
//     limit?: number;
//     status?: string;
//     plan?: string;
//     search?: string;
//   }) {
//     const {
//       page = 1,
//       limit = 20,
//       status,
//       plan,
//       search,
//     } = options;

//     const filter: Record<string, unknown> = {};

//     if (status) filter.status = status;
//     if (plan) filter.plan = plan;

//     if (search) {
//       const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

//       filter.name = {
//         $regex: escaped,
//         $options: "i",
//       };
//     }

//     const safePage = Math.max(page, 1);
//     const safeLimit = Math.min(Math.max(limit, 1), 100);

//     const [organizations, total] = await Promise.all([
//       OrganizationModel.find(filter)
//         .sort({ createdAt: -1 })
//         .skip((safePage - 1) * safeLimit)
//         .limit(safeLimit),

//       OrganizationModel.countDocuments(filter),
//     ]);

//     return {
//       organizations,
//       pagination: {
//         page: safePage,
//         limit: safeLimit,
//         total,
//         totalPages: Math.ceil(total / safeLimit),
//       },
//     };
//   }

//   async updateById(
//     id: string,
//     data: UpdateOrganizationData
//   ) {
//     return OrganizationModel.findByIdAndUpdate(
//       id,
//       { $set: data },
//       { new: true, runValidators: true }
//     );
//   }

//   async deleteById(id: string) {
//     return OrganizationModel.findByIdAndDelete(id);
//   }

//   async incrementUsage(
//     id: string,
//     data: {
//       jobsToday?: number;
//       activeJobs?: number;
//       storageUsedMB?: number;
//     }
//   ) {
//     const increments: Record<string, number> = {};

//     for (const [key, value] of Object.entries(data)) {
//       if (value !== undefined) {
//         increments[`usage.${key}`] = value;
//       }
//     }

//     return OrganizationModel.findByIdAndUpdate(
//       id,
//       { $inc: increments },
//       { new: true }
//     );
//   }

//   async reserveJobSlot(organizationId: string) {
//     return OrganizationModel.findOneAndUpdate(
//       {
//         _id: organizationId,
//         status: "ACTIVE",
//         $expr: {
//           $and: [
//             {
//               $lt: [
//                 "$usage.jobsToday",
//                 "$limits.maxJobsPerDay",
//               ],
//             },
//             {
//               $lt: [
//                 "$usage.activeJobs",
//                 "$limits.maxConcurrentJobs",
//               ],
//             },
//           ],
//         },
//       },
//       {
//         $inc: {
//           "usage.jobsToday": 1,
//           "usage.activeJobs": 1,
//         },
//       },
//       { new: true }
//     );
//   }

//   async releaseActiveJobSlot(organizationId: string) {
//     return OrganizationModel.findOneAndUpdate(
//       {
//         _id: organizationId,
//         "usage.activeJobs": { $gt: 0 },
//       },
//       {
//         $inc: {
//           "usage.activeJobs": -1,
//         },
//       },
//       { new: true }
//     );
//   }

//   async countAll() {
//     return OrganizationModel.countDocuments();
//   }
// }

// export const organizationRepository =
//   new OrganizationRepository();


import { OrganizationModel } from "../models/organization.model.js";

export interface CreateOrganizationData {
  name: string;
  slug: string;
  ownerId: string;
  description?: string;
  plan?: string;
  status?: string;
}

export interface UpdateOrganizationData {
  name?: string;
  description?: string;
  status?: string;
  plan?: string;
  limits?: {
    maxJobsPerDay?: number;
    maxConcurrentJobs?: number;
    maxUsers?: number;
    maxStorageMB?: number;
  };
  settings?: {
    timezone?: string;
    notificationsEnabled?: boolean;
  };
}

export class OrganizationRepository {
  async create(data: CreateOrganizationData) {
    return OrganizationModel.create(data as any);
  }

  async findById(id: string) {
    return OrganizationModel.findById(id);
  }

  // Tenant-scoped read — same query today, hook for future hardening
  async findByIdForTenant(id: string) {
    return OrganizationModel.findById(id);
  }

  async findBySlug(slug: string) {
    return OrganizationModel.findOne({
      slug: slug.toLowerCase(),
    });
  }

  async findByOwner(ownerId: string) {
    return OrganizationModel.find({ ownerId }).sort({ createdAt: -1 });
  }

  async findAll(options: {
    page?: number;
    limit?: number;
    status?: string;
    plan?: string;
    search?: string;
    organizationId?: string;
  }) {
    const {
      page = 1,
      limit = 20,
      status,
      plan,
      search,
      organizationId,
    } = options;

    const filter: Record<string, unknown> = {};

    if (status) filter.status = status;
    if (plan) filter.plan = plan;
    if (organizationId) filter._id = organizationId;

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: escaped, $options: "i" };
    }

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [organizations, total] = await Promise.all([
      OrganizationModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),
      OrganizationModel.countDocuments(filter),
    ]);

    return {
      organizations,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async updateById(id: string, data: UpdateOrganizationData) {
    return OrganizationModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  // Tenant-scoped update — same query today, hook for future hardening
  async updateByIdForTenant(id: string, data: UpdateOrganizationData) {
    return OrganizationModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  async deleteById(id: string) {
    return OrganizationModel.findByIdAndDelete(id);
  }

  async incrementUsage(
    id: string,
    data: {
      jobsToday?: number;
      activeJobs?: number;
      storageUsedMB?: number;
    }
  ) {
    const increments: Record<string, number> = {};

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        increments[`usage.${key}`] = value;
      }
    }

    return OrganizationModel.findByIdAndUpdate(
      id,
      { $inc: increments },
      { new: true }
    );
  }

  async reserveJobSlot(organizationId: string) {
    return OrganizationModel.findOneAndUpdate(
      {
        _id: organizationId,
        status: "ACTIVE",
        $expr: {
          $and: [
            { $lt: ["$usage.jobsToday", "$limits.maxJobsPerDay"] },
            { $lt: ["$usage.activeJobs", "$limits.maxConcurrentJobs"] },
          ],
        },
      },
      {
        $inc: {
          "usage.jobsToday": 1,
          "usage.activeJobs": 1,
        },
      },
      { new: true }
    );
  }

  async releaseActiveJobSlot(organizationId: string) {
    return OrganizationModel.findOneAndUpdate(
      {
        _id: organizationId,
        "usage.activeJobs": { $gt: 0 },
      },
      {
        $inc: { "usage.activeJobs": -1 },
      },
      { new: true }
    );
  }

  async countAll() {
    return OrganizationModel.countDocuments();
  }
}

export const organizationRepository = new OrganizationRepository();