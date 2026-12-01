import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

const EMPTY_QUESTION = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
});

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none';

export default function AdminQuizzesTab({ topics, quizzes, onRefresh, onFeedback }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [topicId, setTopicId] = useState('');
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([EMPTY_QUESTION()]);
  const [saving, setSaving] = useState(false);

  const topicsWithoutQuiz = topics.filter(
    (t) => !quizzes.some((q) => (q.topicId?._id || q.topicId) === t._id)
  );

  const openCreate = () => {
    setEditingId(null);
    const defaultTopic = topicsWithoutQuiz[0] || topics[0];
    setTopicId(defaultTopic?._id || '');
    setTitle(defaultTopic ? `${defaultTopic.title} Quiz` : '');
    setQuestions([EMPTY_QUESTION()]);
    setFormOpen(true);
  };

  const openEdit = (quiz) => {
    setEditingId(quiz._id);
    setTopicId(quiz.topicId?._id || quiz.topicId);
    setTitle(quiz.title);
    setQuestions(
      (quiz.questions || []).map((q) => ({
        questionText: q.questionText,
        options: [...q.options],
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation || '',
      }))
    );
    setFormOpen(true);
  };

  const updateQuestionField = (qIdx, field, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const nextOptions = [...q.options];
        nextOptions[optIdx] = value;
        return { ...q, options: nextOptions };
      })
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, EMPTY_QUESTION()]);
  };

  const removeQuestion = (qIdx) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { topicId, title, questions };
      if (editingId) {
        await api.put(`/admin/quizzes/${editingId}`, payload);
        onFeedback('success', 'Quiz updated.');
      } else {
        await api.post('/admin/quizzes', payload);
        onFeedback('success', 'Quiz created.');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to save quiz.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete quiz "${quiz.title}" and its recorded attempts?`)) return;
    try {
      await api.delete(`/admin/quizzes/${quiz._id}`);
      onFeedback('success', `Deleted quiz "${quiz.title}".`);
      await onRefresh();
    } catch (err) {
      onFeedback('error', err.response?.data?.message || 'Failed to delete quiz.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Topic Quizzes</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create and edit multiple-choice assessment questions per topic.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          disabled={topics.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Quiz
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Quiz' : 'Create Quiz'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-zinc-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Topic</label>
              <select
                required
                disabled={Boolean(editingId)}
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className={`${INPUT_CLASS} disabled:opacity-60`}
              >
                {(editingId ? topics : topicsWithoutQuiz.length > 0 ? topicsWithoutQuiz : topics).map(
                  (t) => (
                    <option key={t._id} value={t._id}>
                      {t.title}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Quiz Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., HTML5 & Semantic Markup Quiz"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-200">
                Questions ({questions.length})
              </h3>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Question
              </button>
            </div>

            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">
                    Question {qIdx + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      className="text-xs font-medium text-red-400 hover:text-red-300 transition"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={q.questionText}
                  onChange={(e) => updateQuestionField(qIdx, 'questionText', e.target.value)}
                  placeholder="Enter question prompt..."
                  className={INPUT_CLASS}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === optIdx}
                        onChange={() =>
                          updateQuestionField(qIdx, 'correctOptionIndex', optIdx)
                        }
                        title="Mark as correct option"
                        className="h-4 w-4 accent-white"
                      />
                      <input
                        type="text"
                        required
                        value={opt}
                        onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                        placeholder={`Option ${optIdx + 1}`}
                        className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
                      />
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                  placeholder="Optional explanation shown after submission..."
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
                />
              </div>
            ))}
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
              {saving ? 'Saving...' : editingId ? 'Update Quiz' : 'Create Quiz'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/90 border-b border-zinc-800 text-xs font-semibold uppercase text-zinc-400">
            <tr>
              <th className="px-5 py-3.5">Quiz Title</th>
              <th className="px-5 py-3.5">Topic</th>
              <th className="px-5 py-3.5">Questions</th>
              <th className="px-5 py-3.5">Pass %</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {quizzes.map((quiz) => (
              <tr key={quiz._id} className="hover:bg-zinc-800/50 transition-colors">
                <td className="px-5 py-3.5 font-semibold text-white">{quiz.title}</td>
                <td className="px-5 py-3.5 text-xs text-zinc-400">
                  {quiz.topicId?.title || '-'}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-zinc-300">
                  {quiz.questions?.length || 0}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-zinc-300">
                  {quiz.topicId?.passingScore ?? 60}%
                </td>
                <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(quiz)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(quiz)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/25 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {quizzes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-zinc-400">
                  No quizzes found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
