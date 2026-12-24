import React from 'react';
import {
  Compass,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MessageCircle,
  Target,
  User,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import ProfileAvatar from './ProfileAvatar';
import { getEmailHref, getWhatsAppHref } from '../utils/contact';

export default function AboutPanel({ onClose }) {
  const emailHref = getEmailHref('Portfolio Inquiry — Vishal R R', 'Hi Vishal, I saw your 3D Portfolio and would like to connect!');
  const waHref = getWhatsAppHref();
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-home"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <User size={13} />
              <span>HOME 01 // MY RESIDENCE &amp; PROFILE</span>
            </div>
            <h2 id="about-panel-title" className="panel-title">
              ABOUT ME
            </h2>
            <p className="panel-subtitle">
              Full Stack Developer · IoT Enthusiast · Computer Science Engineer
            </p>
          </div>
          <button type="button" className="panel-close-btn" onClick={onClose}>
            <X size={15} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="about-hero-card">
            <div className="about-profile-lead">
              <ProfileAvatar className="about-avatar" showStatus />
              <div className="about-identity">
                <h3>{PROFILE.name}</h3>
                <p>{PROFILE.degree}</p>
                <div className="edu-stat-row">
                  <span className="edu-pill">
                    CGPA: <strong>{PROFILE.cgpa}</strong>
                  </span>
                  <span className="edu-pill">
                    STATUS: <strong>AVAILABLE</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="about-quick-links">
              <a
                href={PROFILE.resume}
                download="Vishal-R-R-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link-btn is-resume"
              >
                <Download size={15} />
                <span>Download Resume (PDF)</span>
              </a>
              <a
                href={emailHref}
                target={emailHref.startsWith('http') ? '_blank' : undefined}
                rel={emailHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="social-link-btn is-email"
              >
                <Mail size={15} />
                <span>Email</span>
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link-btn is-whatsapp"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp</span>
                </a>
              )}
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link-btn"
              >
                <Github size={16} />
                <span>GitHub</span>
                <ExternalLink size={12} />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link-btn"
              >
                <Linkedin size={16} />
                <span>LinkedIn</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="cyber-card">
            <div className="card-label">
              <User size={14} />
              <span>Profile Introduction</span>
            </div>
            <p className="card-text">{PROFILE.introduction}</p>
          </div>

          <div className="panel-grid-2">
            <div className="cyber-card">
              <div className="card-label">
                <GraduationCap size={14} />
                <span>Education</span>
              </div>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#fff' }}>
                {PROFILE.degree}
              </h4>
              <p className="card-text" style={{ color: 'var(--text-muted)' }}>
                {PROFILE.college}
              </p>
              <div className="edu-stat-row">
                <span className="edu-pill">
                  CGPA: <strong>{PROFILE.cgpa}</strong>
                </span>
              </div>
            </div>

            <div className="cyber-card">
              <div className="card-label">
                <Target size={14} />
                <span>Career Objective</span>
              </div>
              <p className="card-text">{PROFILE.careerObjective}</p>
            </div>
          </div>

          <div className="cyber-card">
            <div className="card-label">
              <Compass size={14} />
              <span>Professional Interests</span>
            </div>
            <div className="chip-list">
              {PROFILE.interests.map((item, idx) => (
                <span
                  key={item}
                  className={`cyber-chip ${idx % 3 === 1 ? 'is-purple' : idx % 3 === 2 ? 'is-magenta' : ''}`}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
