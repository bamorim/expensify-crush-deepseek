"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { useSession } from "next-auth/react";

export function ExpenseCategoryManager() {
  const [selectedOrgId, setSelectedOrgId] = useState<string>("");
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string; description: string | null } | null>(null);
  const utils = api.useUtils();
  const { data: session } = useSession();

  // Query to get user's organizations
  const { data: organizations, isLoading: orgsLoading } = api.organization.list.useQuery();

  // Query to get categories for selected organization
  const { data: categories, isLoading: categoriesLoading } = api.expenseCategory.list.useQuery(
    { organizationId: selectedOrgId },
    { enabled: !!selectedOrgId }
  );

  // Mutations
  const createCategory = api.expenseCategory.create.useMutation({
    onSuccess: () => {
      setCategoryName("");
      setCategoryDescription("");
      void utils.expenseCategory.invalidate();
    },
  });

  const updateCategory = api.expenseCategory.update.useMutation({
    onSuccess: () => {
      setEditingCategory(null);
      void utils.expenseCategory.invalidate();
    },
  });

  const deleteCategory = api.expenseCategory.delete.useMutation({
    onSuccess: () => {
      void utils.expenseCategory.invalidate();
    },
  });

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrgId && categoryName.trim()) {
      createCategory.mutate({
        organizationId: selectedOrgId,
        name: categoryName.trim(),
        description: categoryDescription.trim() || undefined,
      });
    }
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory?.name.trim() && selectedOrgId) {
      updateCategory.mutate({
        id: editingCategory.id,
        organizationId: selectedOrgId,
        name: editingCategory.name.trim(),
        description: editingCategory.description?.trim() || undefined,
      });
    }
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategory.mutate({ id, organizationId: selectedOrgId });
    }
  };

  const selectedOrganization = organizations?.find(org => org.id === selectedOrgId);
  const userMembership = selectedOrganization?.memberships.find(m => m.userId === session?.user?.id);
  const isAdmin = userMembership?.role === "ADMIN";

  return (
    <div className="w-full max-w-md rounded-lg bg-white/10 p-6">
      <h2 className="text-2xl font-bold mb-4">Expense Categories</h2>
      
      {/* Organization Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Organization</label>
        <select
          value={selectedOrgId}
          onChange={(e) => setSelectedOrgId(e.target.value)}
          className="w-full px-3 py-2 bg-white/5 rounded text-white"
          disabled={orgsLoading}
        >
          <option value="">Choose an organization...</option>
          {organizations?.map((org) => {
            const membership = org.memberships.find(m => m.userId === session?.user?.id);
            return (
              <option key={org.id} value={org.id}>
                {org.name} ({membership?.role})
              </option>
            );
          })}
        </select>
      </div>

      {/* Create Category Form */}
      {selectedOrgId && isAdmin && (
        <form onSubmit={handleCreateCategory} className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Create New Category</h3>
          <div className="space-y-3">
            <div>
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Category name"
                className="w-full px-3 py-2 bg-white/5 rounded text-white"
                disabled={createCategory.isPending}
                required
              />
            </div>
            <div>
              <textarea
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                placeholder="Description (optional)"
                className="w-full px-3 py-2 bg-white/5 rounded text-white"
                disabled={createCategory.isPending}
                rows={2}
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
              disabled={createCategory.isPending || !categoryName.trim()}
            >
              {createCategory.isPending ? "Creating..." : "Create Category"}
            </button>
          </div>
          {createCategory.error && (
            <p className="text-red-400 text-sm mt-2">
              {createCategory.error.message}
            </p>
          )}
        </form>
      )}

      {/* Categories List */}
      {selectedOrgId && (
        <div>
          <h3 className="text-lg font-semibold mb-2">
            Categories for {selectedOrganization?.name}
          </h3>
          {categoriesLoading ? (
            <p className="text-gray-400">Loading...</p>
          ) : categories?.length === 0 ? (
            <p className="text-gray-400">No categories yet</p>
          ) : (
            <ul className="space-y-2">
              {categories?.map((category) => (
                <li key={category.id} className="p-3 bg-white/5 rounded">
                  {editingCategory?.id === category.id ? (
                    <form onSubmit={handleUpdateCategory} className="space-y-3">
                      <div>
                        <input
                          type="text"
                          value={editingCategory.name}
                          onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                          className="w-full px-2 py-1 bg-white/10 rounded text-white"
                          disabled={updateCategory.isPending}
                          required
                        />
                      </div>
                      <div>
                        <textarea
                          value={editingCategory.description || ""}
                          onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                          placeholder="Description (optional)"
                          className="w-full px-2 py-1 bg-white/10 rounded text-white"
                          disabled={updateCategory.isPending}
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-3 py-1 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
                          disabled={updateCategory.isPending || !editingCategory.name.trim()}
                        >
                          {updateCategory.isPending ? "Saving..." : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="px-3 py-1 bg-gray-600 rounded hover:bg-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">{category.name}</div>
                        {category.description && (
                          <div className="text-sm text-gray-400 mt-1">
                            {category.description}
                          </div>
                        )}
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => setEditingCategory({
                              id: category.id,
                              name: category.name,
                              description: category.description,
                            })}
                            className="text-blue-400 hover:text-blue-300"
                            title="Edit category"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(category.id)}
                            className="text-red-400 hover:text-red-300"
                            disabled={deleteCategory.isPending}
                            title="Delete category"
                          >
                            {deleteCategory.isPending ? "🗑️️" : "🗑️"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Error messages */}
      {updateCategory.error && (
        <p className="text-red-400 text-sm mt-2">
          {updateCategory.error.message}
        </p>
      )}
      {deleteCategory.error && (
        <p className="text-red-400 text-sm mt-2">
          {deleteCategory.error.message}
        </p>
      )}

      {/* No organization selected */}
      {!selectedOrgId && (
        <p className="text-gray-400 text-center py-8">
          Select an organization to manage expense categories
        </p>
      )}
    </div>
  );
}