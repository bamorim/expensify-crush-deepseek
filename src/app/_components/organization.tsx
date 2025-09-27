"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export function OrganizationManager() {
  const [orgName, setOrgName] = useState("");
  const [editingOrg, setEditingOrg] = useState<{ id: string; name: string } | null>(null);
  const utils = api.useUtils();

  // Query to get user's organizations
  const { data: organizations, isLoading } = api.organization.list.useQuery();

  // Mutations
  const createOrg = api.organization.create.useMutation({
    onSuccess: () => {
      setOrgName("");
      void utils.organization.invalidate();
    },
  });

  const updateOrg = api.organization.update.useMutation({
    onSuccess: () => {
      setEditingOrg(null);
      void utils.organization.invalidate();
    },
  });

  const deleteOrg = api.organization.delete.useMutation({
    onSuccess: () => {
      void utils.organization.invalidate();
    },
  });

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (orgName.trim()) {
      createOrg.mutate({ name: orgName.trim() });
    }
  };

  const handleUpdateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOrg?.name.trim()) {
      updateOrg.mutate({ id: editingOrg.id, name: editingOrg.name.trim() });
    }
  };

  const handleDeleteOrg = (id: string) => {
    if (confirm("Are you sure you want to delete this organization?")) {
      deleteOrg.mutate({ id });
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
            {organizations?.map((org) => {
              const userMembership = org.memberships.find(m => m.userId === org.memberships[0]?.userId);
              const isAdmin = userMembership?.role === "ADMIN";
              
              return (
                <li key={org.id} className="flex justify-between items-center p-3 bg-white/5 rounded">
                  {editingOrg?.id === org.id ? (
                    <form onSubmit={handleUpdateOrg} className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={editingOrg.name}
                        onChange={(e) => setEditingOrg({ ...editingOrg, name: e.target.value })}
                        className="flex-1 px-2 py-1 bg-white/10 rounded text-white"
                        disabled={updateOrg.isPending}
                      />
                      <button
                        type="submit"
                        className="px-2 py-1 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
                        disabled={updateOrg.isPending || !editingOrg.name.trim()}
                      >
                        {updateOrg.isPending ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingOrg(null)}
                        className="px-2 py-1 bg-gray-600 rounded hover:bg-gray-700"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <span>{org.name}</span>
                      <div className="flex gap-2">
                        <span className="text-sm text-gray-400">
                          {userMembership?.role}
                        </span>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => setEditingOrg({ id: org.id, name: org.name })}
                              className="text-blue-400 hover:text-blue-300"
                              title="Edit organization"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteOrg(org.id)}
                              className="text-red-400 hover:text-red-300"
                              disabled={deleteOrg.isPending}
                              title="Delete organization"
                            >
                              {deleteOrg.isPending ? "🗑️️" : "🗑️"}
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Error messages */}
      {updateOrg.error && (
        <p className="text-red-400 text-sm mt-2">
          {updateOrg.error.message}
        </p>
      )}
      {deleteOrg.error && (
        <p className="text-red-400 text-sm mt-2">
          {deleteOrg.error.message}
        </p>
      )}
    </div>
  );
}