import { useEffect, useState, useCallback, useRef } from 'react';

type WaitStage = 0 | 1 | 2;

interface GoogleSignInWaitState {
  waitStage: WaitStage;
  message: string;
  showMessage: boolean;
}

const MESSAGES: Record<WaitStage, string> = {
  0: 'Signing in...',
  1: 'Connecting to server...',
  2: 'Waking up the server, this can take a moment...',
};

export function useGoogleSignInWait(isSigningIn: boolean): GoogleSignInWaitState & {
  reset: () => void;
} {
  const [state, setState] = useState<GoogleSignInWaitState>({
    waitStage: 0,
    message: MESSAGES[0],
    showMessage: false,
  });

  const timersRef = useRef<{
    stage3sTimer: ReturnType<typeof setTimeout> | null;
    stage8sTimer: ReturnType<typeof setTimeout> | null;
  }>({
    stage3sTimer: null,
    stage8sTimer: null,
  });

  const isRunningRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    if (timersRef.current.stage3sTimer) {
      clearTimeout(timersRef.current.stage3sTimer);
      timersRef.current.stage3sTimer = null;
    }
    if (timersRef.current.stage8sTimer) {
      clearTimeout(timersRef.current.stage8sTimer);
      timersRef.current.stage8sTimer = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearAllTimers();
    setState((prev) => {
      if (prev.waitStage === 0 && prev.message === MESSAGES[0] && prev.showMessage === false) {
        return prev;
      }
      return {
        waitStage: 0,
        message: MESSAGES[0],
        showMessage: false,
      };
    });
    isRunningRef.current = false;
  }, [clearAllTimers]);

  useEffect(() => {
    if (!isSigningIn) {
      reset();
      return;
    }

    if (isRunningRef.current) return;
    isRunningRef.current = true;

    setState((prev) => {
      if (prev.waitStage === 0 && prev.message === MESSAGES[0] && prev.showMessage === false) {
        return prev;
      }
      return {
        waitStage: 0,
        message: MESSAGES[0],
        showMessage: false,
      };
    });

    timersRef.current.stage3sTimer = setTimeout(() => {
      setState((prev) => (prev.waitStage === 1 ? prev : { ...prev, waitStage: 1, message: MESSAGES[1], showMessage: true }));
    }, 3000);

    timersRef.current.stage8sTimer = setTimeout(() => {
      setState((prev) => (prev.waitStage === 2 ? prev : { ...prev, waitStage: 2, message: MESSAGES[2], showMessage: true }));
    }, 8000);

    return () => {
      clearAllTimers();
      isRunningRef.current = false;
    };
  }, [isSigningIn, clearAllTimers, reset]);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted && isSigningIn) {
        reset();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isSigningIn) {
        reset();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSigningIn, reset]);

  return {
    ...state,
    reset,
  };
}