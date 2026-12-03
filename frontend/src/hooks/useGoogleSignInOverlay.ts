import { useEffect, useState, useCallback, useRef } from 'react';

type WaitStage = 0 | 1 | 2;

interface GoogleSignInOverlayState {
  showOverlay: boolean;
  waitStage: WaitStage;
  message: string;
}

export function useGoogleSignInOverlay(isSigningIn: boolean): GoogleSignInOverlayState & {
  cancel: () => void;
} {
  const [state, setState] = useState<GoogleSignInOverlayState>({
    showOverlay: false,
    waitStage: 0,
    message: 'Signing in...',
  });

  const timersRef = useRef<{
    overlayTimer: ReturnType<typeof setTimeout> | null;
    stage3sTimer: ReturnType<typeof setTimeout> | null;
    stage8sTimer: ReturnType<typeof setTimeout> | null;
  }>({
    overlayTimer: null,
    stage3sTimer: null,
    stage8sTimer: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const messages: Record<WaitStage, string> = {
    0: 'Signing in...',
    1: 'Connecting to server...',
    2: 'Waking up the server, this can take a moment...',
  };

  const clearAllTimers = useCallback(() => {
    if (timersRef.current.overlayTimer) {
      clearTimeout(timersRef.current.overlayTimer);
      timersRef.current.overlayTimer = null;
    }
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
    setState({
      showOverlay: false,
      waitStage: 0,
      message: messages[0],
    });
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, [clearAllTimers]);

  const cancel = useCallback(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    if (!isSigningIn) {
      reset();
      return;
    }

    abortControllerRef.current = new AbortController();

    setState({
      showOverlay: false,
      waitStage: 0,
      message: messages[0],
    });

    timersRef.current.overlayTimer = setTimeout(() => {
      setState((prev) => ({ ...prev, showOverlay: true }));
    }, 400);

    timersRef.current.stage3sTimer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        waitStage: 1,
        message: messages[1],
      }));
    }, 3000);

    timersRef.current.stage8sTimer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        waitStage: 2,
        message: messages[2],
      }));
    }, 8000);

    return () => {
      clearAllTimers();
    };
  }, [isSigningIn, clearAllTimers, messages]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.showOverlay) {
        cancel();
      }
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted && isSigningIn) {
        cancel();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isSigningIn) {
        cancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSigningIn, state.showOverlay, cancel]);

  return {
    ...state,
    cancel,
  };
}