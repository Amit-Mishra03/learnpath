import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

const INITIAL_FORM = {
  title: '',
  category: 'Career Track',
  difficulty: 'Beginner',
  description: '',
  isPublished: true,
};

export default function AdminPathsTab({ paths, onRefresh, onFeedback }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormOpen(true);
  };

  const openEdit = (path) => {
    setEditingId(path._id);
    setForm({
      title: path.title,
      category: path.category,
      difficulty: path.difficulty,
      description: path.description,
      isPublished: Boolean(path.isPublished),
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/paths/${editingId}`, form);
        onFeedback('success', 'Learning path updated.');
      } else {
        await api.post('/admin/paths', form);
        onFeedback('success', 'Learning path created.');
      }
      setFormOpen(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to save learning path.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (path) => {
    if (
      !window.confirm(
        `Delete "${path.title}"? This also removes its stages, topics, resources, and quizzes.`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/admin/paths/${path._id}`);
      onFeedback('success', `Deleted "${path.title}".`);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to delete learning path.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Learning Paths</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create, publish, or update skill and career-oriented tracks.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Learning Path
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Learning Path' : 'Create Learning Path'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-zinc-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Full-Stack Web Development"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Category</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Career Track"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-white focus:ring-1 focus:ring-white outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-600 bg-zinc-950 accent-white"
                />
                Published (visible to students)
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief overview of what students will master..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 transition"
            >
              {saving ? 'Saving...' : editingId ? 'Update Path' : 'Create Path'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/90 border-b border-zinc-800 text-xs font-semibold uppercase text-zinc-400">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Difficulty</th>
              <th className="px-5 py-3.5">Structure</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {paths.map((path) => (
              <tr key={path._id} className="hover:bg-zinc-800/50 transition-colors">
                <td className="px-5 py-4 font-semibold text-white">{path.title}</td>
                <td className="px-5 py-4 font-mono text-xs text-zinc-400">{path.category}</td>
                <td className="px-5 py-4 text-zinc-300">{path.difficulty}</td>
                <td className="px-5 py-4 font-mono text-xs text-zinc-400">
                  {path.stageCount} stages · {path.topicCount} topics
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                      path.isPublished
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    }`}
                  >
                    {path.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(path)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(path)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/25 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {paths.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-zinc-400">
                  No learning paths found. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
