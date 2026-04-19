"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { adminApi, Template, CreateTemplateInput, VALID_OCCASIONS } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface TemplateFormModalProps {
  template: Template | null;
  onClose: () => void;
}

export default function TemplateFormModal({ template, onClose }: TemplateFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CreateTemplateInput>({
    name: template?.name || "",
    description: template?.description || "",
    preview: template?.preview || "",
    occasions: template?.occasions || [],
    config: template?.config || {},
    isActive: template?.isActive ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (template) {
        await adminApi.templates.update(template.id, form);
      } else {
        await adminApi.templates.create(form);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template");
    } finally {
      setLoading(false);
    }
  };

  const toggleOccasion = (occ: string) => {
    setForm((prev) => ({
      ...prev,
      occasions: prev.occasions?.includes(occ)
        ? prev.occasions.filter((o) => o !== occ)
        : [...(prev.occasions || []), occ],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {template ? "Edit Template" : "Create Template"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Template Name *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., African Sunset"
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              maxLength={500}
              rows={3}
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the template..."
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Preview Image URL *
            </label>
            <input
              type="url"
              required
              value={form.preview}
              onChange={(e) => setForm({ ...form, preview: e.target.value })}
              placeholder="https://example.com/preview.jpg"
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {form.preview && (
              <div className="mt-3 aspect-video w-full max-w-xs rounded-lg overflow-hidden bg-slate-100">
                <img
                  src={form.preview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Occasions
            </label>
            <div className="flex flex-wrap gap-2">
              {VALID_OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => toggleOccasion(occ)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm transition-colors",
                    form.occasions?.includes(occ)
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  )}
                >
                  {occ.charAt(0).toUpperCase() + occ.slice(1).replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Design Config (JSON)
            </label>
            <textarea
              rows={6}
              value={JSON.stringify(form.config, null, 2)}
              onChange={(e) => {
                try {
                  setForm({ ...form, config: JSON.parse(e.target.value || "{}") });
                } catch {
                  // Invalid JSON, ignore
                }
              }}
              placeholder='{"background": "linear-gradient(...)", "accentColor": "#..."}'
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 font-mono text-sm resize-none"
            />
            <p className="mt-1 text-xs text-slate-500">
              Define background, colors, patterns, and other visual styles
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, isActive: !form.isActive })}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                form.isActive ? "bg-green-600" : "bg-slate-300"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                  form.isActive ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
            <span className="text-sm text-slate-700">
              {form.isActive ? "Active (visible to users)" : "Inactive (hidden from users)"}
            </span>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {loading ? "Saving..." : template ? "Update Template" : "Create Template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
