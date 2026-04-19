"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Eye, EyeOff } from "lucide-react";
import { adminApi, Template, VALID_OCCASIONS } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import TemplateFormModal from "./TemplateFormModal";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOccasion, setFilterOccasion] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchTemplates();
  }, [filterOccasion]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response = await adminApi.templates.list({
        occasion: filterOccasion || undefined,
        limit: 100,
      });
      setTemplates(response.data.templates);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch templates");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingTemplate(null);
    setShowForm(true);
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.templates.delete(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete template");
    }
  };

  const handleToggle = async (template: Template) => {
    try {
      const updated = await adminApi.templates.toggle(template.id);
      setTemplates((prev) =>
        prev.map((t) => (t.id === template.id ? updated.data : t))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle template");
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingTemplate(null);
    fetchTemplates();
  };

  const filteredTemplates = templates.filter((t) =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Card Templates</h1>
          <p className="text-slate-600 mt-1">
            Create and manage greeting card templates for users
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">New Template</span>
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
        <select
          value={filterOccasion}
          onChange={(e) => setFilterOccasion(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        >
          <option value="">All Occasions</option>
          {VALID_OCCASIONS.map((occ) => (
            <option key={occ} value={occ}>
              {occ.charAt(0).toUpperCase() + occ.slice(1).replace("-", " ")}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          No templates found. Create your first template!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className={cn(
                "bg-white rounded-2xl border overflow-hidden transition-all",
                template.isActive
                  ? "border-slate-200 hover:border-slate-300"
                  : "border-slate-200 opacity-60"
              )}
            >
              <div className="aspect-[4/3] relative overflow-hidden bg-slate-100">
                {template.preview ? (
                  <img
                    src={template.preview}
                    alt={template.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    No Preview
                  </div>
                )}
                {!template.isActive && (
                  <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                    <span className="px-3 py-1 bg-slate-900 text-white text-sm rounded-full">
                      Inactive
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{template.name}</h3>
                    {template.description && (
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {template.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {template.occasions.map((occ) => (
                    <span
                      key={occ}
                      className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full"
                    >
                      {occ}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleToggle(template)}
                    className={cn(
                      "flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors",
                      template.isActive
                        ? "bg-green-50 text-green-700 hover:bg-green-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                    title={template.isActive ? "Deactivate" : "Activate"}
                  >
                    {template.isActive ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                    {template.isActive ? "Active" : "Inactive"}
                  </button>
                  <button
                    onClick={() => handleEdit(template)}
                    className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {deleteConfirm === template.id ? (
                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        onClick={() => handleDelete(template.id)}
                        className="px-2 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-2 py-1 text-slate-600 text-sm hover:bg-slate-100 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(template.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-auto"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <TemplateFormModal
          template={editingTemplate}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}
