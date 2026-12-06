import {useEffect, useState} from 'react';
import {readConsent, saveConsent, loadOptionalServices} from '../lib/consent.js';

export function PrivacyChoices() {
  const [choice, setChoice] = useState(() => readConsent() || 'essential');
  const [open, setOpen] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    if (choice === 'allow') loadOptionalServices();
  }, [choice]);

  const choose = (value) => {
    const saved = saveConsent(value);
    if (!saved && value === 'essential' && readConsent() === 'allow') {
      // Reloading would restart analytics from the stale saved "allow", so explain instead.
      setSaveFailed(true);
      return;
    }
    setSaveFailed(false);
    if (choice === 'allow' && value === 'essential') {
      // Analytics scripts already running on this page cannot be unloaded; a reload starts clean.
      window.location.reload();
      return;
    }
    setChoice(value);
    setOpen(false);
  };

  return (
    <>
      {open && (
        <aside className="consent" aria-label="Privacy choices">
          <div>
            <strong>Your privacy choice</strong>
            <p>
              We use essential hosting and security technology. With your permission, we also load analytics. You can
              use the website and booking links without analytics.
            </p>
            {saveFailed && (
              <p role="alert">
                Your browser blocked saving this choice. To stop analytics, clear this site’s data in your browser
                settings or allow site storage, then choose again.
              </p>
            )}
            <div>
              <button onClick={() => choose('essential')}>Essential only</button>
              <button className="consent-allow" onClick={() => choose('allow')}>
                Allow analytics
              </button>
            </div>
            <a href="/privacy-policy">Read Privacy Policy</a>
          </div>
        </aside>
      )}
      <button className="privacy-control" onClick={() => setOpen(true)}>
        Privacy choices
      </button>
    </>
  );
}
