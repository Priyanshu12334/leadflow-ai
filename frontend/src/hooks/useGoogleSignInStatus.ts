import { useEffect, useState, useCallback } from 'react';

interface GoogleSignInStatus {
  buttonText: string;
  showConnectingMessage: boolean;
  showWakeMessage: boolean;
}

export function useGoogleSignInStatus(isSigningIn: boolean): GoogleSignInStatus {
  const [status, setStatus] = useState<GoogleSignInStatus>({
    buttonText: 'Connect with Google',
    showConnectingMessage: false,
    showWakeMessage: false,
  });

  const resetStatus = useCallback(() => {
    setStatus({
      buttonText: 'Connect with Google',
      showConnectingMessage: false,
      showWakeMessage: false,
    });
  }, []);

  useEffect(() => {
    if (!isSigningIn) {
      resetStatus();
      return;
    }

    setStatus({
      buttonText: 'Signing in...',
      showConnectingMessage: false,
      showWakeMessage: false,
    });

    const timer3s = window.setTimeout(() => {
      setStatus((prev) => ({ ...prev, showConnectingMessage: true }));
    }, 3000);

    const timer8s = window.setTimeout(() => {
      setStatus((prev) => ({ ...prev, showWakeMessage: true }));
    }, 8000);

    return () => {
      window.clearTimeout(timer3s);
      window.clearTimeout(timer8s);
    };
  }, [isSigningIn, resetStatus]);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted && isSigningIn) {
        resetStatus();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isSigningIn) {
        resetStatus();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSigningIn, resetStatus]);

  return status;
}