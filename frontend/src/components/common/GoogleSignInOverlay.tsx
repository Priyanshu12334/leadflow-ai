import React, { useEffect } from 'react';
import { LoaderCircle, X } from 'lucide-react';

interface GoogleSignInOverlayProps {
  isOpen: boolean;
  message: string;
  onCancel: () => void;
  waitStage: 0 | 1 | 2;
}

export const GoogleSignInOverlay = ({
  isOpen,
  message,
  onCancel,
  waitStage,
}: GoogleSignInOverlayProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-xs rounded-2xl border border-slate-800 bg-slate-900/90 px-6 py-5 shadow-xl transition-all duration-300 motion-reduce:transition-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 ${
              waitStage > 0 ? 'animate-spin' : ''
            } motion-reduce:animate-none`}
            aria-hidden="true"
          >
            <LoaderCircle className="h-6 w-6" />
          </div>

          <p
            className={`text-sm text-slate-200 transition-all duration-300 motion-reduce:transition-none ${
              waitStage === 0 ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ minHeight: '1.25rem' }}
          >
            Signing in...
          </p>
          <p
            className={`text-sm text-slate-200 transition-all duration-300 motion-reduce:transition-none ${
              waitStage === 1 ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ minHeight: '1.25rem' }}
          >
            Connecting to server...
          </p>
          <p
            className={`text-sm text-slate-200 transition-all duration-300 motion-reduce:transition-none ${
              waitStage === 2 ? 'opacity-100 animate-pulse motion-reduce:animate-none' : 'opacity-0'
            }`}
            style={{ minHeight: '1.25rem' }}
          >
            Waking up the server, this can take a moment...
          </p>

          <button
            type="button"
            onClick={onCancel}
            className="mt-2 text-sm text-slate-400 hover:text-slate-200 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
            autoFocus
          >
            Cancel
          </button>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          aria-label="Cancel sign in"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};