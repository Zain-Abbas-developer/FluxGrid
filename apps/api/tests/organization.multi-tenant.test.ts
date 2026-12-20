
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/repositories/organization.repository.js", () => ({
  organizationRepository: {
    findByIdForTenant: vi.fn(),
    updateByIdForTenant: vi.fn(),
    findById: vi.fn(),
    updateById: vi.fn(),
  },
}));

vi.mock("../src/repositories/user.repository.js", () => ({
  userRepository: {
    findById: vi.fn(),
  },
}));

import { organizationRepository } from "../src/repositories/organization.repository.js";
import { organizationService } from "../src/services/organization.services.js";

const repository = vi.mocked(organizationRepository);

const orgAdminA = {
  id: "user-a",
  role: "ORG_ADMIN",
  organizationId: "org-a",
};

const orgAdminB = {
  id: "user-b",
  role: "ORG_ADMIN",
  organizationId: "org-b",
};

const superAdmin = {
  id: "super-admin",
  role: "SUPER_ADMIN",
  organizationId: null,
};

describe("Organization Tenant Isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows an ORG_ADMIN to access their own organization", async () => {
    repository.findByIdForTenant.mockResolvedValue({
      _id: "org-a",
      name: "Organization A",
    } as never);

    const result = await organizationService.getMyOrganization(orgAdminA);

    expect(result).toBeTruthy();
    expect(repository.findByIdForTenant).toHaveBeenCalledWith("org-a");
  });

  it("rejects an ORG_ADMIN accessing another organization", async () => {
    await expect(
      organizationService.getOrganizationForActor("org-b", orgAdminA)
    ).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("rejects cross-tenant organization updates", async () => {
    await expect(
      organizationService.updateOrganizationForActor(
        "org-b",
        { name: "Unauthorized Update" },
        orgAdminA
      )
    ).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(repository.updateById).not.toHaveBeenCalled();
  });

  it("allows an ORG_ADMIN to update their own organization", async () => {
    repository.updateByIdForTenant.mockResolvedValue({
      _id: "org-a",
      name: "Updated Organization A",
    } as never);

    const result = await organizationService.updateMyOrganization(
      orgAdminA,
      { name: "Updated Organization A" }
    );

    expect(result).toBeTruthy();
    expect(repository.updateByIdForTenant).toHaveBeenCalledWith(
      "org-a",
      { name: "Updated Organization A" }
    );
  });

  it("allows SUPER_ADMIN to access another organization", async () => {
    repository.findById.mockResolvedValue({
      _id: "org-b",
      name: "Organization B",
    } as never);

    const result = await organizationService.getOrganizationForActor(
      "org-b",
      superAdmin
    );

    expect(result).toBeTruthy();
    expect(repository.findById).toHaveBeenCalledWith("org-b");
  });

  it("rejects an ORG_ADMIN without an organizationId", async () => {
    const adminWithoutOrganization = {
      ...orgAdminA,
      organizationId: null,
    };

    await expect(
      organizationService.getMyOrganization(adminWithoutOrganization)
    ).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(repository.findByIdForTenant).not.toHaveBeenCalled();
  });

  it("does not allow an ANALYST to access organization management", async () => {
    const analyst = {
      id: "analyst-1",
      role: "ANALYST",
      organizationId: "org-a",
    };

    await expect(
      organizationService.getOrganizationForActor("org-a", analyst)
    ).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
