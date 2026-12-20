
import { userRepository } from "../repositories/user.repository.js";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export class UserService {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new AppError(
        "User not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    return user;
  }

  async getUsers(options: {
    organizationId?: string;
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) {
    return userRepository.findAll(options);
  }

  async updateProfile(
    userId: string,
    data: {
      name?: string;
      avatar?: string | null;
    }
  ) {
    const user = await userRepository.updateById(
      userId,
      data
    );

    if (!user) {
      throw new AppError(
        "User not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    return user;
  }

  async updateUserStatus(
    userId: string,
    status: "ACTIVE" | "SUSPENDED" | "DISABLED"
  ) {
    const user = await userRepository.updateById(
      userId,
      { status }
    );

    if (!user) {
      throw new AppError(
        "User not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    await userRepository.incrementTokenVersion(userId);

    return user;
  }

  async deleteUser(userId: string) {
    const user = await userRepository.deleteById(userId);

    if (!user) {
      throw new AppError(
        "User not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    return {
      message: "User deleted successfully",
    };
  }

  async getOrganizationUsers(
    organizationId: string,
    page = 1,
    limit = 20
  ) {
    return userRepository.findAll({
      organizationId,
      page,
      limit,
    });
  }
}

export const userService = new UserService();
