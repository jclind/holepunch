import { useState } from 'react';
import { lookupAuthority, type RoadAuthority } from '../data/contacts';
import { formatReportForEmail } from '../lib/format';
import { classificationLabel } from '../lib/roadclass';
import type { Report } from '../types';

export function ContactPanel({ report }: { report: Report }) {
  const authority: RoadAuthority | null = lookupAuthority(
    report.address.state,
    report.address.city,
    report.roadClass?.classification,
  );

  const [copied, setCopied] = useState(false);

  async function copyDetails() {
    const { body } = formatReportForEmail(report);
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert('Could not copy to clipboard.');
    }
  }

  const classification = report.roadClass?.classification;
  const ref = report.roadClass?.ref;

  return (
    <section className="contact-panel">
      <header>
        <h3>Where to report</h3>
        {classification && (
          <span className="muted small">
            {classificationLabel(classification)}
            {ref ? ` · ${ref}` : ''}
          </span>
        )}
      </header>

      {!authority && (
        <p className="muted small">
          Couldn't determine the right authority. Use the generic email button below
          and pick a recipient yourself.
        </p>
      )}

      {authority && (
        <>
          <p className="auth-name">
            <strong>{authority.name}</strong>{' '}
            <span className="muted small">— {authority.jurisdiction}</span>
          </p>
          {authority.notes && <p className="muted small">{authority.notes}</p>}

          <ul className="methods">
            {authority.methods.map((m, i) => (
              <li key={i}>
                {m.kind === 'web' && (
                  <a className="method-btn" href={m.url} target="_blank" rel="noreferrer">
                    🌐 {m.label}
                  </a>
                )}
                {m.kind === 'phone' && (
                  <a className="method-btn" href={`tel:${m.number.replace(/[^\d+]/g, '')}`}>
                    📞 {m.label} — {m.number}
                  </a>
                )}
                {m.kind === 'email' && (
                  <a className="method-btn" href={`mailto:${m.address}`}>
                    ✉️ {m.label} — {m.address}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <button type="button" className="secondary copy-btn" onClick={copyDetails}>
            {copied ? 'Copied!' : 'Copy details to clipboard'}
          </button>
          <p className="muted small copy-hint">
            Paste into the form, an email, or read out on the phone.
          </p>
        </>
      )}
    </section>
  );
}
