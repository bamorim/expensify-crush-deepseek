"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export function OrganizationManager() {
  const [orgName, setOrgName] = useState("");
  const utils = api.useUtils();

  // Query to get user's organizations
  const { data: organizations, isLoading } = api.organization.list.useQuery();

  // Mutation to create organization
  const createOrg = api.organization.create.useMutation({
    onSuccess: () => {
      setOrgName("");
      void utils.organization.invalidate();
    },
  });

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (orgName.trim()) {
      createOrg.mutate({ name: orgName.trim() });
    }
  };

  return (
    <div className="w-full max-w-md rounded-lg bg-white/10 p-6">
      <h2 className="text-2xl font-bold mb-4">Organizations</h2>
      
      {/* Create Organization Form */}
      <form onSubmit={handleCreateOrg} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Organization name"
            className="flex-1 px-3 py-2 bg-white/5 rounded text-white"
            disabled={createOrg.isPending}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
            disabled={createOrg.isPending || !orgName.trim()}
          >
            {createOrg.isPending ? "Creating..." : "Create"}
          </button>
        </div>
        {createOrg.error && (
          <p className="text-red-400 text-sm mt-2">
            {createOrg.error.message}
          </p>
        )}
      </form>

      {/* Organizations List */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Your Organizations</h3>
        {isLoading ? (
          <p className="text-gray-400">Loading...</p>
        ) : organizations?.length === 0 ? (
          <p className="text-gray-400">No organizations yet</p>
        ) : (
          <ul className="space-y-2">
            {organizations?.map((org) => (
              <li key={org.id} className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span>{org.name}</span>
                <span className="text-sm text-gray-400">
                  {org.memberships.find(m => m.userId === org.memberships[0]?.userId)?.role}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}