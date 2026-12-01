import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { PublicHub } from './components/PublicHub';
import { Toast, type ToastMessage } from './components/Toast';
import { THEMES } from './data/themes';
import type { HubState } from './types/hub';
import { loadHubState, resetHubState, saveHubState } from './utils/storage';

export function App() {
  const [state, setState] = useState<HubState>(() => loadHubState());
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const pageViewRecordedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2600);
    },
    []
  );

  // Persist every state change to localStorage
  useEffect(() => {
    saveHubState(state);
  }, [state]);

  // Increment page view once per page mount (StrictMode-safe)
  useEffect(() => {
    if (pageViewRecordedRef.current) return;
    pageViewRecordedRef.current = true;
    setState((prev) => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        pageViews: prev.analytics.pageViews + 1,
      },
    }));
  }, []);

  // Keep document title synchronized with profile name
  useEffect(() => {
    document.title = state.profile.name
      ? `${state.profile.name} | Personal Link Hub`
      : 'Personal Link Hub';
  }, [state.profile.name]);

  const handleCopyLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      showToast('Sahifa havolasi nusxalandi!');
    } catch {
      showToast('Havolani nusxalab bo‘lmadi', 'error');
    }
  };

  const handleLinkClick = (linkId: string) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.map((link) =>
        link.id === linkId ? { ...link, clicks: link.clicks + 1 } : link
      ),
    }));
  };

  const handleResetAnalytics = () => {
    setState((prev) => ({
      ...prev,
      analytics: {
        pageViews: 0,
        lastResetAt: new Date().toISOString(),
      },
      links: prev.links.map((link) => ({ ...link, clicks: 0 })),
    }));
    showToast('Analitika ko‘rsatkichlari nolga tushirildi', 'info');
  };

  const handleResetToSeed = () => {
    const seed = resetHubState();
    setState(seed);
    showToast('Namuna ma’lumotlar tiklandi', 'info');
  };

  const theme = THEMES[state.appearance.theme];

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-300 ${theme.pageBgClass} ${theme.fontClass}`}
    >
      {/* Subtle atmospheric glow for Glassmorphism */}
      {state.appearance.theme === 'glassmorphism' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full opacity-30 blur-3xl"
            style={{ backgroundColor: state.appearance.accentColor }}
          />
        </div>
      )}

      <div className="relative z-10">
        {isEditing ? (
          <AdminPanel
            state={state}
            onExitEdit={() => setIsEditing(false)}
            onUpdateState={(updater) => setState(updater)}
            onReplaceState={(nextState) => setState(nextState)}
            onResetAnalytics={handleResetAnalytics}
            onResetToSeed={handleResetToSeed}
            onNotify={showToast}
          />
        ) : (
          <PublicHub
            state={state}
            onEnterEdit={() => setIsEditing(true)}
            onCopyLink={handleCopyLink}
            onLinkClick={handleLinkClick}
          />
        )}
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default App;
