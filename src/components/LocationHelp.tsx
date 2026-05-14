import { useEffect, useRef } from 'react';

export function LocationHelp({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="help-dialog"
      onClose={onClose}
      onClick={(e) => {
        // click on the backdrop (the dialog itself, not its children) closes
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="help-content">
        <header className="help-header">
          <h2>Enable location</h2>
          <button
            type="button"
            className="help-close"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <p className="muted">
          Holepunch needs your location to record where the pothole is. Pick your
          browser below for steps.
        </p>

        <details open>
          <summary>iOS Safari (iOS 26)</summary>
          <ol>
            <li>
              <strong>Settings → Privacy &amp; Security → Location Services</strong> —
              must be <em>On</em>.
            </li>
            <li>
              <strong>Settings → Apps → Safari → Location</strong> → set to{' '}
              <em>Ask</em>. If this is set to <em>Never</em>, Safari silently denies
              without ever showing a prompt — this is the most common cause.
            </li>
            <li>
              Reload this page (pull down to refresh) and tap{' '}
              <strong>Report Pothole</strong>. iOS should pop up a system prompt — tap{' '}
              <em>Allow</em>.
            </li>
            <li>
              Still failing after you allowed it? Toggle{' '}
              <strong>Settings → Privacy &amp; Security → Location Services</strong>{' '}
              off, wait a few seconds, then on again, and retry.
            </li>
          </ol>
          <p className="muted small">
            Don't bother looking for "Website Settings" inside Safari's menus — in iOS
            26 that item only appears <em>after</em> a site has been prompted for a
            permission at least once. Until then, the System Settings path above is
            the only way.
          </p>
        </details>

        <details>
          <summary>iOS Chrome, Edge, Firefox, Brave</summary>
          <ol>
            <li>
              <strong>Settings → Privacy &amp; Security → Location Services</strong> —
              must be <em>On</em>.
            </li>
            <li>
              <strong>
                Settings → (your browser, e.g. Chrome) → Location
              </strong>{' '}
              → <em>While Using the App</em>.
            </li>
            <li>
              Reload this page. The first time you tap <strong>Report Pothole</strong>{' '}
              the browser will ask — choose <em>Allow</em>.
            </li>
          </ol>
          <p className="muted small">
            All iOS browsers use Safari's engine, but each app has its own location
            permission.
          </p>
        </details>

        <details>
          <summary>Installed to home screen (PWA)</summary>
          <ol>
            <li>
              When you "Add to Home Screen", iOS treats Holepunch as a separate app.
            </li>
            <li>
              <strong>Settings → Holepunch → Location</strong> →{' '}
              <em>While Using the App</em>.
            </li>
            <li>Reopen Holepunch and tap the report button.</li>
          </ol>
        </details>

        <details>
          <summary>Android Chrome</summary>
          <ol>
            <li>Tap the lock/info icon left of the URL → <strong>Permissions</strong>.</li>
            <li>Set <strong>Location</strong> to <em>Allow</em>.</li>
            <li>
              If "Location" isn't listed, go to <strong>Settings → Site settings →
              Location</strong> and make sure it's enabled, then reload.
            </li>
            <li>
              Android also has a system toggle: <strong>Settings → Location</strong> must
              be on.
            </li>
          </ol>
        </details>

        <details>
          <summary>macOS Safari / Chrome</summary>
          <ol>
            <li>
              <strong>System Settings → Privacy &amp; Security → Location Services</strong>{' '}
              → on, and your browser checked.
            </li>
            <li>
              In the browser, allow location for this site when prompted (Safari: site
              settings; Chrome: lock icon → Site settings → Location → Allow).
            </li>
            <li>
              If it still says "location unavailable", open Terminal and run{' '}
              <code>sudo killall locationd</code> to kick CoreLocation, then retry.
            </li>
          </ol>
        </details>

        <button type="button" className="primary help-done" onClick={onClose}>
          Got it
        </button>
      </div>
    </dialog>
  );
}
