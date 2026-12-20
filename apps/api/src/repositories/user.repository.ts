
import { UserModel } from "../models/user.model.js";
import type { Types } from "mongoose";

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role?: string;
  organizationId?: Types.ObjectId | null;
  status?: string;
}

export interface UpdateUserData {
  name?: string;
  avatar?: string | null;
  status?: string;
  role?: string;
  organizationId?: Types.ObjectId | null;
}

export class UserRepository {
  async create(data: CreateUserData) {
    return UserModel.create(data as any);
  }

  async findById(id: string) {
    return UserModel.findById(id);
  }

  async findByEmail(email: string) {
    return UserModel.findOne({
      email: email.toLowerCase(),
    }).select("+password");
  }

  async findByEmailWithoutPassword(email: string) {
    return UserModel.findOne({
      email: email.toLowerCase(),
    });
  }

  async findByIdAndOrganization(
    id: string,
    organizationId: string
  ) {
    return UserModel.findOne({
      _id: id,
      organizationId,
    });
  }

  async findAll(options: {
    organizationId?: string;
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) {
    const {
      organizationId,
      page = 1,
      limit = 20,
      role,
      status,
      search,
    } = options;

    const filter: Record<string, unknown> = {};

    if (organizationId) filter.organizationId = organizationId;
    if (role) filter.role = role;
    if (status) filter.status = status;

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }

    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const skip = (Math.max(page, 1) - 1) * safeLimit;

    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),

      UserModel.countDocuments(filter),
    ]);

    return {
      users,
      pagination: {
        page: Math.max(page, 1),
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async updateById(
    id: string,
    data: UpdateUserData
  ) {
    return UserModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  async updateByIdAndOrganization(
    id: string,
    organizationId: string,
    data: UpdateUserData
  ) {
    return UserModel.findOneAndUpdate(
      { _id: id, organizationId },
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  async incrementTokenVersion(id: string) {
    return UserModel.findByIdAndUpdate(
      id,
      { $inc: { tokenVersion: 1 } },
      { new: true }
    );
  }

  async updateLastLogin(id: string) {
    return UserModel.findByIdAndUpdate(
      id,
      { $set: { lastLoginAt: new Date() } },
      { new: true }
    );
  }

  async deleteById(id: string) {
    return UserModel.findByIdAndDelete(id);
  }

  async countByOrganization(organizationId: string) {
    return UserModel.countDocuments({
      organizationId,
    });
  }

  async existsByEmail(email: string) {
    return UserModel.exists({
      email: email.toLowerCase(),
    });
  }
}

export const userRepository = new UserRepository();
