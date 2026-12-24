import React from 'react';
import { Award, BadgeCheck, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, CERTIFICATIONS } from '../data/portfolio';

export default function AchievementsPanel({ onClose }) {
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-hall"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ach-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <Trophy size={13} />
              <span>HALL 03 // TROPHY &amp; HONORS PAVILION</span>
            </div>
            <h2 id="ach-panel-title" className="panel-title">
              ACHIEVEMENTS & CERTIFICATIONS
            </h2>
            <p className="panel-subtitle">
              Competition awards, inter-college presentations, and verified learning platforms
            </p>
          </div>
          <button type="button" className="panel-close-btn" onClick={onClose}>
            <X size={15} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="card-label">
            <Trophy size={14} />
            <span>Awards & Participations</span>
          </div>
          <div className="award-grid">
            {ACHIEVEMENTS.map((item) => (
              <div
                key={item.id}
                className="award-card"
                style={{ '--award-accent': item.accent }}
              >
                <span className="award-badge">
                  <Award size={12} />
                  <span>{item.badge}</span>
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', color: '#fff' }}>
                  {item.title}
                </h3>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: item.accent }}>
                  {item.venue}
                </p>
                <p className="card-text" style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="card-label" style={{ marginTop: 6 }}>
            <BadgeCheck size={14} />
            <span>Certification Platforms</span>
          </div>
          <div className="cert-grid">
            {CERTIFICATIONS.map((cert) => (
              <div key={cert.name} className="cert-card">
                <BadgeCheck size={18} style={{ color: cert.accent, flexShrink: 0 }} />
                <span>{cert.name}</span>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
