import React from 'react';
import { Cpu, X } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/skills';

export default function SkillsPanel({ onClose }) {
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-hub"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skills-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <Cpu size={13} />
              <span>HUB 06 // ENGINEERING CENTER</span>
            </div>
            <h2 id="skills-panel-title" className="panel-title">
              TECHNICAL SKILLS
            </h2>
            <p className="panel-subtitle">
              Full-stack engineering technologies, databases, developer tools, and embedded IoT hardware
            </p>
          </div>
          <button type="button" className="panel-close-btn" onClick={onClose}>
            <X size={15} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="skills-grid">
            {SKILL_CATEGORIES.map((category) => (
              <section
                key={category.id}
                className="skill-module"
                style={{ '--mod-accent': category.accent }}
              >
                <div className="skill-module-head">
                  <h3 className="skill-module-title">{category.title}</h3>
                  <span className="skill-module-code">{category.code}</span>
                </div>
                <div className="skill-tag-grid">
                  {category.skills.map((skill) => (
                    <span key={skill} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
