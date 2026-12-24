import React from 'react';
import { ArrowRight, Compass, Download, Keyboard, Mail, MessageCircle, MousePointerClick, User } from 'lucide-react';
import { DISTRICTS, PROFILE } from '../data/portfolio';
import ProfileAvatar from './ProfileAvatar';
import { getEmailHref, getWhatsAppHref } from '../utils/contact';

export default function Hero({ onExploreWork, onOpenAbout, onStartDrive, onSelectDistrict, ready = true }) {
  const emailHref = getEmailHref('Portfolio Inquiry — Vishal R R', 'Hi Vishal, I saw your 3D Portfolio and would like to connect!');
  const waHref = getWhatsAppHref();

  return (
    <section
      className={`hero-overlay ${ready ? 'is-ready' : 'is-waiting'}`}
      aria-label="Hero Introduction"
    >
      <div className="hero-main">
        <div className="hero-identity-row">
          <div className="hero-photo-col">
            <ProfileAvatar className="hero-photo" showStatus />
            <span className="hero-internship-badge">
              <span className="hero-status-dot" />
              <span>OPEN TO INTERNSHIP</span>
            </span>
          </div>
          <div className="hero-identity-meta">
            <span className="hero-eyebrow">{PROFILE.heroEyebrow}</span>
            <h1 className="hero-name">
              <span className="hero-name-accent">{PROFILE.displayName}</span>
            </h1>
            <p className="hero-role">{PROFILE.title}</p>
          </div>
        </div>

        <p className="hero-description">{PROFILE.heroDescription}</p>

        <div className="hero-actions">
          <button
            type="button"
            className="hero-btn hero-btn-primary"
            onClick={onExploreWork}
          >
            <span>EXPLORE MY WORK</span>
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            className="hero-btn hero-btn-secondary"
            onClick={onOpenAbout}
          >
            <User size={16} />
            <span>ABOUT ME</span>
          </button>
        </div>

        <div className="hero-contact-row">
          <a
            href={emailHref}
            target={emailHref.startsWith('http') ? '_blank' : undefined}
            rel={emailHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="hero-btn hero-btn-email"
          >
            <Mail size={15} />
            <span>EMAIL ME</span>
          </a>

          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn hero-btn-whatsapp"
            >
              <MessageCircle size={15} />
              <span>WHATSAPP</span>
            </a>
          ) : (
            <button
              type="button"
              className="hero-btn hero-btn-whatsapp is-unset"
              onClick={() => onSelectDistrict('contact')}
              title="Add your WhatsApp number in src/data/portfolio.js"
            >
              <MessageCircle size={15} />
              <span>WHATSAPP</span>
            </button>
          )}
        </div>

        <div className="hero-utility-row">
          <a
            href={PROFILE.resume}
            download="Vishal-R-R-Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn hero-btn-resume"
          >
            <Download size={15} />
            <span>DOWNLOAD RESUME</span>
          </a>

          <button
            type="button"
            className="hero-drive-trigger"
            onClick={onStartDrive}
          >
            <Compass size={15} />
            <span>LAUNCH FREE-DRIVE MODE</span>
          </button>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="hero-hints">
          <span className="hero-hint">
            <span className="hero-hint-icon">
              <Keyboard size={13} />
            </span>
            <span>WASD / ARROW KEYS TO DRIVE</span>
          </span>
          <span className="hero-hint">
            <span className="hero-hint-icon">
              <MousePointerClick size={13} />
            </span>
            <span>SCROLL TO EXPLORE</span>
          </span>
        </div>

        <div className="hero-sector-strip" aria-label="Quick city sectors">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              className="hero-sector-chip"
              onClick={() => onSelectDistrict(d.id)}
            >
              {d.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
