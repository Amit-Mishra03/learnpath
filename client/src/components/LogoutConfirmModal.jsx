import { useEffect } from 'react';

export default function LogoutConfirmModal({ isOpen, onCancel, onConfirm }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#1E1E1E] border border-zinc-800 rounded-xl max-w-sm w-full p-6 shadow-2xl">
        <h2 id="logout-modal-title" className="text-lg font-semibold text-white">
          Confirm Logout
        </h2>
        <p className="text-sm text-zinc-400 mt-2">
          Are you sure you want to log out of LearnPath?
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-white text-zinc-950 hover:bg-zinc-200 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            Confirm Logout
          </button>
        </div>
      </div>
    </div>
  );
}
