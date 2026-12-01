import { useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

const RESOURCE_TYPES = ['article', 'video', 'documentation', 'course', 'practice'];

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none';

export default function AdminResourcesTab({
  topics,
  resources,
  onRefresh,
  onFeedback,
}) {
  const [filterTopicId, setFilterTopicId] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    topicId: '',
    title: '',
    url: '',
    type: 'documentation',
  });
  const [saving, setSaving] = useState(false);

  const filteredResources = useMemo(() => {
    if (filterTopicId === 'all') return resources;
    return resources.filter((r) => (r.topicId?._id || r.topicId) === filterTopicId);
  }, [resources, filterTopicId]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      topicId: filterTopicId !== 'all' ? filterTopicId : topics[0]?._id || '',
      title: '',
      url: '',
      type: 'documentation',
    });
    setFormOpen(true);
  };

  const openEdit = (resource) => {
    setEditingId(resource._id);
    setForm({
      topicId: resource.topicId?._id || resource.topicId,
      title: resource.title,
      url: resource.url,
      type: resource.type,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/resources/${editingId}`, form);
        onFeedback('success', 'Resource updated.');
      } else {
        await api.post('/admin/resources', form);
        onFeedback('success', 'Resource created.');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to save resource.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (resource) => {
    if (!window.confirm(`Delete resource "${resource.title}"?`)) return;
    try {
      await api.delete(`/admin/resources/${resource._id}`);
      onFeedback('success', `Deleted resource "${resource.title}".`);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to delete resource.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Curated Resources</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Attach external articles, videos, docs, courses, and practice links to topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterTopicId}
            onChange={(e) => setFilterTopicId(e.target.value)}
            aria-label="Filter resources by topic"
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white focus:ring-1 focus:ring-white outline-none"
          >
            <option value="all">All Topics</option>
            {topics.map((t) => (
              <option key={t._id} value={t._id}>
                {t.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreate}
            disabled={topics.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 transition"
          >
            <Plus className="w-4 h-4" />
            New Resource
          </button>
        </div>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Resource' : 'Add Resource'}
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
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Topic</label>
              <select
                required
                value={form.topicId}
                onChange={(e) => setForm({ ...form, topicId: e.target.value })}
                className={INPUT_CLASS}
              >
                {topics.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., MDN Guide"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={INPUT_CLASS}
              >
                {RESOURCE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">URL</label>
            <input
              type="url"
              required
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://..."
              className={INPUT_CLASS}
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
              {saving ? 'Saving...' : editingId ? 'Update Resource' : 'Create Resource'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/90 border-b border-zinc-800 text-xs font-semibold uppercase text-zinc-400">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Topic</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Link</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredResources.map((res) => (
              <tr key={res._id} className="hover:bg-zinc-800/50 transition-colors">
                <td className="px-5 py-3.5 font-semibold text-white">{res.title}</td>
                <td className="px-5 py-3.5 text-xs text-zinc-400">
                  {res.topicId?.title || '-'}
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 font-mono text-xs text-zinc-300">
                    {res.type}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-white hover:text-zinc-300 underline underline-offset-4"
                  >
                    Open
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
                <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(res)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(res)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/25 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredResources.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-zinc-400">
                  No resources found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
