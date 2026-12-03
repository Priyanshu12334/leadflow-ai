import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, ArrowRight, LoaderCircle } from 'lucide-react';
import { GoogleIcon } from '../common/GoogleIcon';
import { useGoogleSignInStatus } from '../../hooks/useGoogleSignInStatus';

export const CtaSection = () => {
  const { isAuthenticated, loginWithGoogle, googleSigningIn, googleAuthError } = useAuth();
  const navigate = useNavigate();
  const { buttonText, showConnectingMessage, showWakeMessage } = useGoogleSignInStatus(googleSigningIn);

  return (
    <section className="py-16 bg-[#13151f] border-b border-[#2a2d3a]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-3xl font-bold text-slate-100 tracking-tight mb-3">
          Ready to automate your lead follow-up?
        </h2>
        <p className="landing-secondary-text text-sm text-slate-50 mb-7 leading-relaxed">
          Join founders, SDRs, and agencies saving hours every week with AI-generated Gmail drafts.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-1">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2.5 rounded-md transition-colors cursor-pointer"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { void loginWithGoogle(); }}
              disabled={googleSigningIn}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2.5 rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
            >
              {googleSigningIn ? <LoaderCircle className="w-4 h-4 animate-spin motion-reduce:animate-none" /> : <GoogleIcon />}
              {buttonText}
            </button>
          )}
        </div>
        <div className="mb-1 flex min-h-5 items-center justify-center">
          {googleAuthError ? (
            <p role="alert" className="flex items-center justify-center gap-1.5 text-xs text-red-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {googleAuthError}
            </p>
          ) : (
            <>
              {showConnectingMessage && (
                <p role="status" className="flex items-center justify-center gap-1.5 text-xs text-amber-300 animate-pulse motion-reduce:animate-none">
                  <LoaderCircle className="w-3.5 h-3.5 shrink-0" />
                  Connecting to server...
                </p>
              )}
              {showWakeMessage && (
                <p role="status" className="flex items-center justify-center gap-1.5 text-xs text-amber-300 animate-pulse motion-reduce:animate-none">
                  <LoaderCircle className="w-3.5 h-3.5 shrink-0" />
                  Waking up the server, this can take a moment...
                </p>
              )}
            </>
          )}
        </div>

        <p className="flex items-center font-semibold justify-center text-sm text-slate-600">
          No credit card required · 20 free drafts included every month
        </p>
      </div>
    </section>
  );
}
