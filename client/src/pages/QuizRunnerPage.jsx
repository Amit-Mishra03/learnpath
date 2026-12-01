import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import api from '../api/axios';
import StudentNavbar from '../components/StudentNavbar';

export default function QuizRunnerPage() {
  const { topicId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchQuiz = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/quizzes/topic/${topicId}`);
      const loadedQuiz = res.data.quiz;
      setQuiz(loadedQuiz);
      setAnswers(new Array(loadedQuiz.questions.length).fill(null));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load quiz.');
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => {
    setResults(null);
    setSubmitError('');
    fetchQuiz();
  }, [fetchQuiz]);

  const handleSelectOption = (questionIndex, optionIndex) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
    setSubmitError('');
  };

  const answeredCount = answers.filter((a) => a !== null).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (answers.some((a) => a === null)) {
      setSubmitError('Please answer every question before submitting your quiz.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/quizzes/topic/${topicId}/attempt`, { answers });
      setResults(res.data.results);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResults(null);
    setSubmitError('');
    if (quiz) {
      setAnswers(new Array(quiz.questions.length).fill(null));
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          to={`/topics/${topicId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Topic Workspace
        </Link>

        {loading ? (
          <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-8 animate-pulse space-y-4">
            <div className="h-6 w-48 bg-zinc-800 rounded" />
            <div className="h-8 w-2/3 bg-zinc-800 rounded" />
            <div className="h-24 w-full bg-zinc-900 rounded" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        ) : quiz && !quiz.isUnlocked ? (
          <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-white">Quiz Locked</h1>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              Complete the required prerequisites before attempting{' '}
              <span className="font-semibold text-white">{quiz.title}</span>.
            </p>
            {quiz.missingPrerequisites?.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {quiz.missingPrerequisites.map((prereq) => (
                  <Link
                    key={prereq._id}
                    to={`/topics/${prereq._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-sm font-medium text-amber-400 hover:bg-amber-500/25 transition"
                  >
                    {prereq.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : quiz && results ? (
          <div className="space-y-6">
            <section
              className={`rounded-xl border bg-[#1E1E1E] p-6 sm:p-8 ${
                results.passed ? 'border-emerald-500/40' : 'border-amber-500/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex flex-wrap items-center gap-2.5">
                    {results.passed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Passed Assessment
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                        <AlertTriangle className="w-4 h-4" />
                        Revision Needed
                      </span>
                    )}
                    <span className="text-xs font-mono text-zinc-400">
                      Passing Threshold: {results.passingScore}%
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-white">
                    You scored {results.scorePercent}% ({results.correctCount}/
                    {results.totalQuestions})
                  </h1>
                  <p className="text-sm text-zinc-300">
                    {results.passed
                      ? `Great work! Your best score on "${quiz.topicTitle}" is now ${results.bestScore}%.`
                      : `This topic has been flagged for revision because ${results.scorePercent}% is below the ${results.passingScore}% passing threshold. Review the explanations and resources, then retake the quiz.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Retake Quiz
                  </button>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Answer Breakdown</h2>

              {results.questionResults.map((item, idx) => (
                <div
                  key={item.questionId || idx}
                  className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-white">
                      <span className="font-mono text-xs text-zinc-400 mr-2">Q{idx + 1}.</span>
                      {item.questionText}
                    </h3>
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                  </div>

                  <div className="space-y-2">
                    {item.options.map((opt, optIdx) => {
                      const isCorrectOption = optIdx === item.correctOptionIndex;
                      const isSelected = optIdx === item.selectedIndex;

                      let optionStyle = 'border-zinc-800 bg-zinc-900 text-zinc-400';
                      if (isCorrectOption) {
                        optionStyle =
                          'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-medium';
                      } else if (isSelected && !isCorrectOption) {
                        optionStyle = 'border-red-500/40 bg-red-500/10 text-red-300';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`rounded-lg border px-4 py-2.5 text-sm flex items-center justify-between gap-2 ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {isCorrectOption && (
                            <span className="text-xs font-semibold text-emerald-400 shrink-0">
                              Correct Answer
                            </span>
                          )}
                          {isSelected && !isCorrectOption && (
                            <span className="text-xs font-semibold text-red-400 shrink-0">
                              Your Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs sm:text-sm text-zinc-300">
                      <span className="font-semibold text-white">Explanation: </span>
                      {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </section>
          </div>
        ) : quiz ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <ClipboardCheck className="w-4 h-4 text-white" />
                    Topic Assessment
                  </div>
                  <h1 className="mt-1 text-2xl font-bold text-white">{quiz.title}</h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Topic: <span className="font-medium text-zinc-200">{quiz.topicTitle}</span> ·
                    Passing score:{' '}
                    <span className="font-mono font-semibold text-white">
                      {quiz.passingScore}%
                    </span>
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-900 border border-zinc-700 px-4 py-2.5 text-sm font-mono text-zinc-200">
                  {answeredCount} / {quiz.questions.length} answered
                </div>
              </div>
            </section>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-start gap-2.5 text-sm text-red-400"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="space-y-4">
              {quiz.questions.map((question, qIndex) => (
                <fieldset
                  key={question._id}
                  className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 space-y-4"
                >
                  <legend className="text-base font-semibold text-white">
                    <span className="font-mono text-xs text-white bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded mr-2">
                      Q{qIndex + 1}
                    </span>
                    {question.questionText}
                  </legend>

                  <div className="space-y-2.5 pt-1">
                    {question.options.map((option, optIndex) => {
                      const selected = answers[qIndex] === optIndex;
                      return (
                        <label
                          key={optIndex}
                          className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm cursor-pointer transition-all ${
                            selected
                              ? 'border-white bg-zinc-800 text-white font-medium'
                              : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${qIndex}`}
                            checked={selected}
                            onChange={() => handleSelectOption(qIndex, optIndex)}
                            className="h-4 w-4 accent-white"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link
                to={`/topics/${topicId}`}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 transition"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            </div>
          </form>
        ) : null}
      </main>
    </div>
  );
}
