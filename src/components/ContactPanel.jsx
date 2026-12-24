import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Info,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import ProfileAvatar from './ProfileAvatar';
import {
  getEmailHref,
  getMailtoHref,
  getWhatsAppHref,
  openEmailComposer,
} from '../utils/contact';

export default function ContactPanel({ onClose }) {
  const emailHref = getEmailHref(
    'Portfolio Inquiry — Vishal R R',
    'Hi Vishal, I saw your 3D Portfolio and would like to connect!'
  );
  const waHref = getWhatsAppHref();
  const [copied, setCopied] = useState(false);
  const [draftNotice, setDraftNotice] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'
  const [sentName, setSentName] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setDraftNotice(`Copy manually: ${PROFILE.email}`);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSendDirectEmail = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;

    const senderName = form.name.trim();
    const subjectLine = form.subject.trim() || `Portfolio Inquiry from ${senderName || 'Visitor'}`;

    if (!PROFILE.web3formsKey) {
      setStatus('error');
      setDraftNotice('Web3Forms access key needed — get a free key at web3forms.com and paste it here.');
      return;
    }

    setStatus('sending');
    setDraftNotice('');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: PROFILE.web3formsKey,
          name: senderName,
          email: form.email.trim(),
          subject: subjectLine,
          message: form.message.trim(),
          from_name: 'Vishal 3D Portfolio',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setSentName(senderName);
        setForm({ name: '', email: '', subject: '', message: '' });
        setStatus('sent');
        setDraftNotice('');
      } else {
        setStatus('error');
        setDraftNotice(data.message || 'Could not send right now. Try Gmail or WhatsApp below.');
      }
    } catch {
      setStatus('error');
      setDraftNotice('Network error while sending. You can send via Gmail or WhatsApp below.');
    }
  };

  const handleResetComposer = () => {
    setStatus('idle');
    setDraftNotice('');
  };

  const handleSendWhatsApp = () => {
    const text = [
      form.name ? `Hi Vishal, I'm ${form.name}.` : 'Hi Vishal,',
      form.subject ? `Subject: ${form.subject}` : '',
      form.message || PROFILE.whatsappMessage,
    ]
      .filter(Boolean)
      .join('\n\n');
    const url = getWhatsAppHref(text);
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-office"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <Mail size={13} />
              <span>OFF 04 // EXECUTIVE OFFICE &amp; RECEPTION</span>
            </div>
            <h2 id="contact-panel-title" className="panel-title">
              CONTACT
            </h2>
            <p className="panel-subtitle">
              Connect with {PROFILE.name} for full-stack development, IoT collaborations, or engineering roles
            </p>
          </div>
          <button type="button" className="panel-close-btn" onClick={onClose}>
            <X size={15} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="contact-banner-layout">
            {/* Top — Wide Magazine-Style Profile Hero Banner */}
            <section className="contact-hero-banner">
              <div className="contact-banner-glow" aria-hidden="true" />
              <ProfileAvatar className="contact-banner-avatar" showStatus />

              <div className="contact-banner-info">
                <div className="contact-status-pill">
                  <span className="hero-status-dot" />
                  <span>OPEN TO OPPORTUNITIES</span>
                </div>

                <h3 className="contact-banner-name">{PROFILE.name}</h3>
                <p className="contact-banner-role">
                  Full Stack Developer × IoT Enthusiast · Erode Sengunthar Engineering College
                </p>
                <p className="contact-banner-pitch">
                  Available for full-stack roles, freelance projects, and IoT collaborations. Reach out directly below!
                </p>

                <div className="contact-banner-actions">
                  <a
                    href={emailHref}
                    target={emailHref.startsWith('http') ? '_blank' : undefined}
                    rel={emailHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="hero-btn hero-btn-email contact-btn"
                  >
                    <Mail size={15} />
                    <span>EMAIL ME</span>
                  </a>
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hero-btn hero-btn-whatsapp contact-btn"
                    >
                      <MessageCircle size={15} />
                      <span>WHATSAPP</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="hero-btn hero-btn-whatsapp is-unset contact-btn"
                      onClick={() =>
                        setDraftNotice('Add your WhatsApp number in src/data/portfolio.js to enable direct chat.')
                      }
                    >
                      <MessageCircle size={15} />
                      <span>WHATSAPP</span>
                    </button>
                  )}
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-chip-link"
                  >
                    <Linkedin size={14} style={{ color: '#38bdf8' }} />
                    <span>LinkedIn</span>
                    <ExternalLink size={11} />
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-chip-link is-purple"
                  >
                    <Github size={14} style={{ color: '#c084fc' }} />
                    <span>GitHub</span>
                    <ExternalLink size={11} />
                  </a>
                  <button
                    type="button"
                    className="contact-chip-link"
                    onClick={handleCopyEmail}
                    title={PROFILE.email}
                  >
                    {copied ? <Check size={14} style={{ color: '#4ade80' }} /> : <Copy size={14} />}
                    <span>{copied ? 'COPIED!' : 'COPY EMAIL'}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Bottom — Clean Modern Message Composer / Sent Confirmation */}
            {status === 'sent' ? (
              <div className="contact-sent-card" role="status">
                <div className="contact-sent-icon">
                  <CheckCircle2 size={38} />
                </div>
                <h4>Message Sent{sentName ? `, ${sentName}` : ''}!</h4>
                <p>
                  {draftNotice ||
                    `Your message has been delivered to ${PROFILE.email}. Vishal will reply to you soon!`}
                </p>
                <div className="contact-sent-actions">
                  <button
                    type="button"
                    className="hero-btn hero-btn-primary contact-send-btn"
                    onClick={handleResetComposer}
                  >
                    <Send size={14} />
                    <span>SEND ANOTHER MESSAGE</span>
                  </button>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hero-btn hero-btn-whatsapp contact-send-btn"
                    >
                      <MessageCircle size={14} />
                      <span>CHAT ON WHATSAPP</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <form className="contact-wide-form" onSubmit={handleSendDirectEmail}>
                <div className="contact-form-head">
                  <h4>Send a message</h4>
                  <span className={`contact-form-hint ${status === 'error' ? 'is-error' : ''}`}>
                    {draftNotice || `Delivered directly to ${PROFILE.email}`}
                  </span>
                </div>

                <div className="contact-row-2">
                  <div className="form-field">
                    <label htmlFor="contact-name">Name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={handleChange}
                      disabled={status === 'sending'}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="contact-email">Email</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      disabled={status === 'sending'}
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    placeholder="Job opportunity, freelance project, or collaboration"
                    value={form.subject}
                    onChange={handleChange}
                    disabled={status === 'sending'}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="Write your message here..."
                    value={form.message}
                    onChange={handleChange}
                    disabled={status === 'sending'}
                    required
                  />
                </div>

                <div className="contact-form-footer">
                  <span className="contact-subtle-meta">
                    <Info size={13} />
                    <span>
                      Sends directly here (or{' '}
                      <button
                        type="button"
                        className="contact-inline-link"
                        onClick={() => openEmailComposer(form.subject, form.message)}
                      >
                        open Gmail
                      </button>
                      {' / '}
                      <a href={getMailtoHref(form.subject, form.message)} className="contact-inline-link">
                        mail app
                      </a>
                      ).
                    </span>
                  </span>
                  <div className="contact-footer-btns">
                    {waHref && (
                      <button
                        type="button"
                        className="hero-btn hero-btn-whatsapp contact-send-btn"
                        onClick={handleSendWhatsApp}
                      >
                        <MessageCircle size={15} />
                        <span>SEND WHATSAPP</span>
                      </button>
                    )}
                    <button
                      type="submit"
                      className="hero-btn contact-send-btn"
                      style={{
                        background: 'linear-gradient(135deg, #dc2626, #ef4444)',
                        borderColor: 'rgba(248, 113, 113, 0.65)',
                        color: '#ffffff',
                        boxShadow: '0 0 22px rgba(220, 38, 38, 0.35)',
                      }}
                      disabled={status === 'sending'}
                    >
                      {status === 'sending' ? (
                        <Loader2 size={15} className="spin-icon" />
                      ) : (
                        <Send size={15} />
                      )}
                      <span>{status === 'sending' ? 'SENDING...' : 'SEND EMAIL'}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
