import React from 'react';
import { Briefcase, Calendar, X } from 'lucide-react';
import { EXPERIENCE } from '../data/portfolio';

export default function ExperiencePanel({ onClose }) {
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-company"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exp-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <Briefcase size={13} />
              <span>HQ 05 // CORPORATE TECH CAMPUS</span>
            </div>
            <h2 id="exp-panel-title" className="panel-title">
              EXPERIENCE
            </h2>
            <p className="panel-subtitle">
              Structured technical internships in Machine Learning and Space / Drone Systems
            </p>
          </div>
          <button type="button" className="panel-close-btn" onClick={onClose}>
            <X size={15} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="timeline">
            {EXPERIENCE.map((item) => (
              <div
                key={item.id}
                className="timeline-item"
                style={{ '--item-accent': item.accent }}
              >
                <span className="timeline-dot" />
                <div className="timeline-top">
                  <div>
                    <span
                      style={{
                        display: 'inline-block',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.66rem',
                        letterSpacing: '0.14em',
                        color: item.accent,
                        marginBottom: 4,
                      }}
                    >
                      {item.tag}
                    </span>
                    <h3 className="timeline-role">{item.role}</h3>
                    <div className="timeline-org">{item.organization}</div>
                  </div>
                  <span className="timeline-date">
                    <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    {item.duration}
                  </span>
                </div>

                <p className="card-text">{item.description}</p>

                <ul className="feature-list">
                  {item.highlights.map((h) => (
                    <li key={h}>
                      <span
                        className="feature-bullet"
                        style={{
                          background: item.accent,
                          boxShadow: `0 0 8px ${item.accent}`,
                        }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
