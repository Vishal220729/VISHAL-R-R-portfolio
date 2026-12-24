import React from 'react';

/**
 * Bespoke high-tech SVG visual schematics for each of Vishal's 5 projects.
 * Eliminates external image dependencies and broken URLs while staying 100% on-theme.
 */
export default function ProjectVisual({ type }) {
  switch (type) {
    case 'clauselens':
      return (
        <svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ClauseLens dashboard visual">
          <defs>
            <linearGradient id="cl-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#071326" />
              <stop offset="100%" stopColor="#0b1a36" />
            </linearGradient>
            <linearGradient id="cl-bar" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#0066FF" />
              <stop offset="100%" stopColor="#00F5FF" />
            </linearGradient>
          </defs>
          <rect width="480" height="270" fill="url(#cl-bg)" />
          <g opacity="0.14" stroke="#00F5FF" strokeWidth="1">
            {[40, 80, 120, 160, 200, 240].map((y) => (
              <line key={y} x1="0" y1={y} x2="480" y2={y} />
            ))}
          </g>
          {/* Portal tabs */}
          <rect x="28" y="24" width="128" height="30" rx="6" fill="#00F5FF" fillOpacity="0.16" stroke="#00F5FF" />
          <text x="92" y="43" fill="#00F5FF" fontSize="11" fontFamily="monospace" textAnchor="middle">ADMIN PORTAL</text>
          <rect x="168" y="24" width="136" height="30" rx="6" fill="#0f2344" stroke="#334155" />
          <text x="236" y="43" fill="#cbd5e1" fontSize="11" fontFamily="monospace" textAnchor="middle">COMPANY</text>
          <rect x="316" y="24" width="136" height="30" rx="6" fill="#0f2344" stroke="#334155" />
          <text x="384" y="43" fill="#cbd5e1" fontSize="11" fontFamily="monospace" textAnchor="middle">FREELANCER</text>
          {/* Risk analyzer panel */}
          <rect x="28" y="72" width="210" height="170" rx="10" fill="#0a162e" stroke="#00F5FF" strokeOpacity="0.45" />
          <text x="46" y="98" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">AI Risk Analyzer</text>
          {[
            { y: 118, w: 155, c: '#00F5FF', label: 'CLAUSE SCAN' },
            { y: 154, w: 112, c: '#A855F7', label: 'LIABILITY CHECK' },
            { y: 190, w: 138, c: '#FF00AA', label: 'PAYMENT TERMS' },
          ].map((r, i) => (
            <g key={i}>
              <text x="46" y={r.y} fill="#94a3b8" fontSize="9" fontFamily="monospace">{r.label}</text>
              <rect x="46" y={r.y + 6} width="172" height="10" rx="5" fill="#1e293b" />
              <rect x="46" y={r.y + 6} width={r.w} height="10" rx="5" fill={r.c} />
            </g>
          ))}
          {/* Chart.js style bars */}
          <rect x="256" y="72" width="196" height="170" rx="10" fill="#0a162e" stroke="#0066FF" strokeOpacity="0.55" />
          <text x="274" y="98" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">Agreement Metrics</text>
          {[62, 102, 82, 118, 94].map((h, i) => (
            <rect key={i} x={282 + i * 31} y={222 - h} width="19" height={h} rx="4" fill="url(#cl-bar)" />
          ))}
          <text x="354" y="238" fill="#64748b" fontSize="9" fontFamily="monospace" textAnchor="middle">JAVA 21 // MYSQL // CHART.JS</text>
        </svg>
      );

    case 'volunteer':
      return (
        <svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Volunteer Management System visual">
          <rect width="480" height="270" fill="#070e22" />
          <circle cx="240" cy="135" r="95" fill="#0066FF" fillOpacity="0.12" />
          <circle cx="240" cy="135" r="78" fill="none" stroke="#0066FF" strokeOpacity="0.45" strokeDasharray="6 6" />
          {/* Connected node network */}
          {[
            [110, 80, '#00F5FF', 'VOLUNTEER'],
            [370, 80, '#A855F7', 'ORGANIZER'],
            [110, 195, '#A855F7', 'ACTIVITIES'],
            [370, 195, '#00F5FF', 'SCHEDULES'],
          ].map(([x, y, c, label], i) => (
            <g key={i}>
              <line x1="240" y1="135" x2={x} y2={y} stroke={c} strokeWidth="2" strokeOpacity="0.65" />
              <rect x={x - 56} y={y - 24} width="112" height="48" rx="10" fill="#0c1836" stroke={c} strokeWidth="1.5" />
              <text x={x} y={y + 4} fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">{label}</text>
            </g>
          ))}
          <rect x="176" y="103" width="128" height="64" rx="14" fill="#0b1f48" stroke="#00F5FF" strokeWidth="2" />
          <text x="240" y="131" fill="#00F5FF" fontSize="12" fontWeight="bold" fontFamily="monospace" textAnchor="middle">MYSQL CORE</text>
          <text x="240" y="150" fill="#cbd5e1" fontSize="10" fontFamily="monospace" textAnchor="middle">JSP / JDBC</text>
        </svg>
      );

    case 'interview':
      return (
        <svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Online Interview Sharing Portal visual">
          <rect width="480" height="270" fill="#0d0820" />
          <circle cx="380" cy="60" r="90" fill="#FF00AA" fillOpacity="0.1" />
          {[
            { y: 34, c: '#A855F7', title: 'Technical Round Log', tag: 'DSA + JAVA' },
            { y: 104, c: '#FF00AA', title: 'HR Experience Feed', tag: 'PLACEMENT' },
            { y: 174, c: '#00F5FF', title: 'Student Insights Hub', tag: 'SHARED' },
          ].map((card, idx) => (
            <g key={idx}>
              <rect x="44" y={card.y} width="392" height="56" rx="10" fill="#13112e" stroke={card.c} strokeOpacity="0.7" strokeWidth="1.5" />
              <circle cx="76" cy={card.y + 28} r="13" fill={card.c} fillOpacity="0.22" stroke={card.c} />
              <rect x="104" y={card.y + 15} width="160" height="10" rx="5" fill="#e2e8f0" fillOpacity="0.9" />
              <rect x="104" y={card.y + 32} width="220" height="7" rx="3.5" fill="#64748b" />
              <rect x="342" y={card.y + 17} width="78" height="22" rx="6" fill={card.c} fillOpacity="0.18" stroke={card.c} />
              <text x="381" y={card.y + 32} fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">{card.tag}</text>
            </g>
          ))}
        </svg>
      );

    case 'attendance':
      return (
        <svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Smart Student Attendance System IoT visual">
          <rect width="480" height="270" fill="#0d081c" />
          {/* LoRa wave arcs */}
          {[36, 62, 88].map((r, i) => (
            <circle key={i} cx="240" cy="135" r={r} fill="none" stroke="#FF00AA" strokeWidth="2" strokeOpacity={0.7 - i * 0.2} />
          ))}
          {/* RFID Card */}
          <rect x="42" y="92" width="118" height="86" rx="12" fill="#141830" stroke="#00F5FF" strokeWidth="2" />
          <rect x="60" y="114" width="28" height="22" rx="4" fill="#00F5FF" fillOpacity="0.3" stroke="#00F5FF" />
          <text x="101" y="160" fill="#00F5FF" fontSize="12" fontWeight="bold" fontFamily="monospace" textAnchor="middle">RFID TAG</text>
          {/* ESP32 Center Chip */}
          <rect x="196" y="91" width="88" height="88" rx="12" fill="#1a0d2e" stroke="#FF00AA" strokeWidth="2.5" />
          <text x="240" y="132" fill="#ffffff" fontSize="15" fontWeight="bold" fontFamily="monospace" textAnchor="middle">ESP32</text>
          <text x="240" y="152" fill="#FF00AA" fontSize="10" fontFamily="monospace" textAnchor="middle">LoRa NODE</text>
          {/* Classroom Receiver */}
          <rect x="320" y="92" width="118" height="86" rx="12" fill="#0c1830" stroke="#A855F7" strokeWidth="2" />
          <text x="379" y="128" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">ATTENDANCE</text>
          <text x="379" y="148" fill="#A855F7" fontSize="11" fontFamily="monospace" textAnchor="middle">LOGGED ✓</text>
          <line x1="160" y1="135" x2="196" y2="135" stroke="#00F5FF" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="284" y1="135" x2="320" y2="135" stroke="#A855F7" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      );

    case 'careonix':
    default:
      return (
        <svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CAREONIX Smart Medicine Box visual">
          <rect width="480" height="270" fill="#061224" />
          <circle cx="155" cy="135" r="95" fill="#00F5FF" fillOpacity="0.1" />
          {/* Smart Medicine Box chassis */}
          <rect x="52" y="72" width="204" height="128" rx="16" fill="#0b1a33" stroke="#00F5FF" strokeWidth="2" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={68 + i * 60} y="92" width="52" height="58" rx="8" fill="#102544" stroke={i === 1 ? '#00F5FF' : '#A855F7'} strokeWidth="1.5" />
          ))}
          <text x="154" y="178" fill="#00F5FF" fontSize="12" fontWeight="bold" fontFamily="monospace" textAnchor="middle">CAREONIX // DS3231 RTC</text>
          {/* Connection pulse */}
          <path d="M256 135 L292 135" stroke="#A855F7" strokeWidth="2.5" strokeDasharray="5 5" />
          {/* Caregiver Mobile App Card */}
          <rect x="292" y="42" width="136" height="186" rx="18" fill="#0a162e" stroke="#A855F7" strokeWidth="2" />
          <rect x="312" y="64" width="96" height="24" rx="6" fill="#00F5FF" fillOpacity="0.18" />
          <text x="360" y="80" fill="#00F5FF" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">LIVE STATUS</text>
          <rect x="312" y="102" width="96" height="36" rx="8" fill="#16284a" />
          <text x="360" y="124" fill="#ffffff" fontSize="10" fontFamily="monospace" textAnchor="middle">FIREBASE SYNC</text>
          <rect x="312" y="150" width="96" height="36" rx="8" fill="#23123c" stroke="#A855F7" />
          <text x="360" y="172" fill="#e9d5ff" fontSize="10" fontFamily="monospace" textAnchor="middle">DOSE ACK</text>
          <text x="360" y="210" fill="#64748b" fontSize="8.5" fontFamily="monospace" textAnchor="middle">ESP32 // WI-FI</text>
        </svg>
      );
  }
}
