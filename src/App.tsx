import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BIRTHDAY_CONFIG } from './config/birthdayConfig';
import { checkWebGLSupport } from './utils/webglSupport';
import { OpeningScreen } from './components/OpeningScreen';
import { PasswordScreen } from './components/PasswordScreen';
import { LoadingScreen } from './components/LoadingScreen';

const LazyWorldExperience = lazy(() =>
  import('./components/WorldExperience').then((m) => ({ default: m.WorldExperience }))
);

type AppStage = 'opening' | 'password' | 'loading' | 'world';

export function App() {
  const webglAvailable = useMemo(() => checkWebGLSupport(), []);
  const shouldBypass = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return BIRTHDAY_CONFIG.devBypass || params.has('dev');
  }, []);

  const [stage, setStage] = useState<AppStage>(shouldBypass ? 'loading' : 'opening');
  const [loadProgress, setLoadProgress] = useState(12);

  useEffect(() => {
    if (stage !== 'loading') return;
    let current = 15;
    const timer = window.setInterval(() => {
      current += Math.random() * 22 + 12;
      if (current >= 100) {
        setLoadProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => setStage('world'), 350);
      } else {
        setLoadProgress(current);
      }
    }, 180);
    return () => window.clearInterval(timer);
  }, [stage]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <AnimatePresence mode="wait">
        {stage === 'opening' && (
          <OpeningScreen
            key="opening"
            webglAvailable={webglAvailable}
            onProceed={() => setStage('password')}
          />
        )}

        {stage === 'password' && (
          <PasswordScreen
            key="password"
            webglAvailable={webglAvailable}
            onUnlock={() => setStage('loading')}
          />
        )}

        {stage === 'loading' && (
          <LoadingScreen key="loading" progress={loadProgress} />
        )}
      </AnimatePresence>

      {stage === 'world' && (
        <Suspense fallback={<LoadingScreen progress={95} />}>
          <LazyWorldExperience webglAvailable={webglAvailable} />
        </Suspense>
      )}
    </div>
  );
}

export default App;
