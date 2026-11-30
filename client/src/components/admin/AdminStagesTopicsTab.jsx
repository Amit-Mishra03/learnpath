import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

export default function AdminStagesTopicsTab({
  paths,
  stages,
  topics,
  onRefresh,
  onFeedback,
}) {
  const [selectedPathId, setSelectedPathId] = useState('all');

  // Stage form state
  const [stageFormOpen, setStageFormOpen] = useState(false);
  const [editingStageId, setEditingStageId] = useState(null);
  const [stageForm, setStageForm] = useState({
    pathId: '',
    title: '',
    description: '',
    order: 1,
  });

  // Topic form state
  const [topicFormOpen, setTopicFormOpen] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [topicForm, setTopicForm] = useState({
    pathId: '',
    stageId: '',
    title: '',
    description: '',
    order: 1,
    passingScore: 60,
    prerequisites: [],
  });

  const [saving, setSaving] = useState(false);

  const filteredStages = useMemo(() => {
    if (selectedPathId === 'all') return stages;
    return stages.filter((s) => (s.pathId?._id || s.pathId) === selectedPathId);
  }, [stages, selectedPathId]);

  const filteredTopics = useMemo(() => {
    if (selectedPathId === 'all') return topics;
    return topics.filter((t) => (t.pathId?._id || t.pathId) === selectedPathId);
  }, [topics, selectedPathId]);

  const stagesForTopicForm = useMemo(
    () => stages.filter((s) => (s.pathId?._id || s.pathId) === topicForm.pathId),
    [stages, topicForm.pathId]
  );

  const prerequisiteOptions = useMemo(
    () =>
      topics.filter(
        (t) =>
          (t.pathId?._id || t.pathId) === topicForm.pathId && t._id !== editingTopicId
      ),
    [topics, topicForm.pathId, editingTopicId]
  );

  // Stage handlers
  const openCreateStage = () => {
    const defaultPathId =
      selectedPathId !== 'all' ? selectedPathId : paths[0]?._id || '';
    setEditingStageId(null);
    setStageForm({
      pathId: defaultPathId,
      title: '',
      description: '',
      order: filteredStages.length + 1,
    });
    setStageFormOpen(true);
  };

  const openEditStage = (stage) => {
    setEditingStageId(stage._id);
    setStageForm({
      pathId: stage.pathId?._id || stage.pathId,
      title: stage.title,
      description: stage.description || '',
      order: stage.order,
    });
    setStageFormOpen(true);
  };

  const handleStageSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingStageId) {
        await api.put(`/admin/stages/${editingStageId}`, stageForm);
        onFeedback('success', 'Stage updated.');
      } else {
        await api.post('/admin/stages', stageForm);
        onFeedback('success', 'Stage created.');
      }
      setStageFormOpen(false);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to save stage.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStage = async (stage) => {
    if (!window.confirm(`Delete stage "${stage.title}" and all its topics?`)) return;
    try {
      await api.delete(`/admin/stages/${stage._id}`);
      onFeedback('success', `Deleted stage "${stage.title}".`);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to delete stage.');
    }
  };

  // Topic handlers
  const openCreateTopic = () => {
    const defaultPathId =
      selectedPathId !== 'all' ? selectedPathId : paths[0]?._id || '';
    const firstStage = stages.find(
      (s) => (s.pathId?._id || s.pathId) === defaultPathId
    );
    setEditingTopicId(null);
    setTopicForm({
      pathId: defaultPathId,
      stageId: firstStage?._id || '',
      title: '',
      description: '',
      order: 1,
      passingScore: 60,
      prerequisites: [],
    });
    setTopicFormOpen(true);
  };

  const openEditTopic = (topic) => {
    setEditingTopicId(topic._id);
    setTopicForm({
      pathId: topic.pathId?._id || topic.pathId,
      stageId: topic.stageId?._id || topic.stageId,
      title: topic.title,
      description: topic.description || '',
      order: topic.order,
      passingScore: topic.passingScore ?? 60,
      prerequisites: (topic.prerequisites || []).map((p) => p._id || p),
    });
    setTopicFormOpen(true);
  };

  const handleTopicPathChange = (nextPathId) => {
    const firstStage = stages.find((s) => (s.pathId?._id || s.pathId) === nextPathId);
    setTopicForm((prev) => ({
      ...prev,
      pathId: nextPathId,
      stageId: firstStage?._id || '',
      prerequisites: [],
    }));
  };

  const togglePrerequisite = (prereqId) => {
    setTopicForm((prev) => {
      const exists = prev.prerequisites.includes(prereqId);
      return {
        ...prev,
        prerequisites: exists
          ? prev.prerequisites.filter((id) => id !== prereqId)
          : [...prev.prerequisites, prereqId],
      };
    });
  };

  const handleTopicSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingTopicId) {
        await api.put(`/admin/topics/${editingTopicId}`, topicForm);
        onFeedback('success', 'Topic updated.');
      } else {
        await api.post('/admin/topics', topicForm);
        onFeedback('success', 'Topic created.');
      }
      setTopicFormOpen(false);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to save topic.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTopic = async (topic) => {
    if (!window.confirm(`Delete topic "${topic.title}"?`)) return;
    try {
      await api.delete(`/admin/topics/${topic._id}`);
      onFeedback('success', `Deleted topic "${topic.title}".`);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to delete topic.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stages &amp; Topics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize ordered stages, topics, passing thresholds, and topic prerequisites.
          </p>
        </div>

        <select
          value={selectedPathId}
          onChange={(e) => setSelectedPathId(e.target.value)}
          aria-label="Filter by learning path"
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#2563EB] focus:outline-none"
        >
          <option value="all">All Learning Paths</option>
          {paths.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {/* STAGES SECTION */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Stages</h2>
          <button
            type="button"
            onClick={openCreateStage}
            disabled={paths.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            New Stage
          </button>
        </div>

        {stageFormOpen && (
          <form
            onSubmit={handleStageSubmit}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingStageId ? 'Edit Stage' : 'Create Stage'}
              </h3>
              <button
                type="button"
                onClick={() => setStageFormOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Learning Path
                </label>
                <select
                  required
                  value={stageForm.pathId}
                  onChange={(e) => setStageForm({ ...stageForm, pathId: e.target.value })}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  {paths.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={stageForm.title}
                  onChange={(e) => setStageForm({ ...stageForm, title: e.target.value })}
                  placeholder="Stage 1: Foundations"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={stageForm.order}
                  onChange={(e) => setStageForm({ ...stageForm, order: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={stageForm.description}
                onChange={(e) => setStageForm({ ...stageForm, description: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStageFormOpen(false)}
                className="rounded-lg border border-[#E2E8F0] px-3.5 py-1.5 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#2563EB] px-4 py-1.5 text-sm font-semibold text-white"
              >
                {saving ? 'Saving...' : editingStageId ? 'Update Stage' : 'Create Stage'}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Stage Title</th>
                <th className="px-5 py-3">Learning Path</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredStages.map((stage) => (
                <tr key={stage._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs">{stage.order}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{stage.title}</td>
                  <td className="px-5 py-3.5 text-slate-600">{stage.pathId?.title || '-'}</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditStage(stage)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStage(stage)}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-[#EF4444] hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredStages.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-slate-500">
                    No stages found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* TOPICS SECTION */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Topics &amp; Prerequisites</h2>
          <button
            type="button"
            onClick={openCreateTopic}
            disabled={stages.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            New Topic
          </button>
        </div>

        {topicFormOpen && (
          <form
            onSubmit={handleTopicSubmit}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingTopicId ? 'Edit Topic' : 'Create Topic'}
              </h3>
              <button
                type="button"
                onClick={() => setTopicFormOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Learning Path
                </label>
                <select
                  required
                  value={topicForm.pathId}
                  onChange={(e) => handleTopicPathChange(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  {paths.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stage</label>
                <select
                  required
                  value={topicForm.stageId}
                  onChange={(e) => setTopicForm({ ...topicForm, stageId: e.target.value })}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  <option value="">Select stage...</option>
                  {stagesForTopicForm.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.order}. {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Topic Title
                </label>
                <input
                  type="text"
                  required
                  value={topicForm.title}
                  onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                  placeholder="e.g., REST APIs with Express"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={topicForm.order}
                  onChange={(e) => setTopicForm({ ...topicForm, order: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Passing Score (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={topicForm.passingScore}
                  onChange={(e) =>
                    setTopicForm({ ...topicForm, passingScore: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={topicForm.description}
                onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Prerequisite Topics (multi-select)
              </label>
              {prerequisiteOptions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No other topics in this path available as prerequisites yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto rounded-xl border border-[#E2E8F0] p-3 bg-[#F8FAFC]">
                  {prerequisiteOptions.map((opt) => (
                    <label
                      key={opt._id}
                      className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={topicForm.prerequisites.includes(opt._id)}
                        onChange={() => togglePrerequisite(opt._id)}
                        className="h-3.5 w-3.5 rounded text-[#2563EB]"
                      />
                      <span className="truncate">{opt.title}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTopicFormOpen(false)}
                className="rounded-lg border border-[#E2E8F0] px-3.5 py-1.5 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#2563EB] px-4 py-1.5 text-sm font-semibold text-white"
              >
                {saving ? 'Saving...' : editingTopicId ? 'Update Topic' : 'Create Topic'}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Topic</th>
                <th className="px-5 py-3">Stage</th>
                <th className="px-5 py-3">Prerequisites</th>
                <th className="px-5 py-3">Pass %</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredTopics.map((topic) => (
                <tr key={topic._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs">
                    {topic.stageId?.order ?? '-'}.{topic.order}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{topic.title}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {topic.stageId?.title || '-'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {topic.prerequisites?.length > 0
                      ? topic.prerequisites.map((p) => p.title).join(', ')
                      : 'None'}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">{topic.passingScore}%</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditTopic(topic)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTopic(topic)}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-[#EF4444] hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTopics.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                    No topics found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
