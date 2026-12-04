import { createPortal } from 'react-dom';
import { LoaderCircle } from 'lucide-react';

export const LogoutLoader = ({ showError, error, onDismiss }: { showError: boolean; error: string | null; onDismiss: () => void }) => {
  if (!showError) {
    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="rounded-lg bg-[#11141c] px-5 py-3 shadow-2xl flex flex-row items-center gap-3 w-auto whitespace-nowrap">
          <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none text-indigo-400" />
          <p className="text-sm text-slate-100">Logging out...</p>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onDismiss}>
      <div className="rounded-lg bg-[#11141c] p-5 shadow-2xl flex flex-col items-center gap-3 max-w-sm" onClick={(e) => e.stopPropagation()}>
        <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none text-red-400" />
        <p className="text-sm text-red-300 text-center">{error || 'Logout failed. Please try again.'}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="mt-2 inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md border border-[#343847] px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5"
        >
          Dismiss
        </button>
      </div>
    </div>,
    document.body,
  );
};
