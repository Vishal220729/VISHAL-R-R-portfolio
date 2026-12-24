export const PROFILE = {
  name: 'Vishal R R',
  displayName: 'VISHAL R R',
  status: 'AVAILABLE FOR OPPORTUNITIES',
  heroEyebrow: "HELLO, WORLD. I'M",
  title: 'FULL STACK DEVELOPER × IoT ENTHUSIAST',
  roles: [
    'Full Stack Developer',
    'IoT Enthusiast',
    'Computer Science Engineer',
  ],
  heroDescription:
    'I turn ideas into useful digital experiences — from web applications to connected devices.',
  degree: 'B.E. Computer Science and Engineering',
  college: 'Erode Sengunthar Engineering College, Erode',
  cgpa: '7.5',
  introduction:
    'Computer Science undergraduate with hands-on experience in full-stack web development, database-driven applications and IoT-based systems. Interested in building practical digital solutions by combining frontend development, backend programming and connected technologies.',
  interests: [
    'Full-Stack Web Engineering',
    'IoT & Embedded Systems',
    'Database-Driven Applications',
    'RESTful API Architecture',
    'Smart Hardware Prototyping',
    'Machine Learning Workflows',
  ],
  careerObjective:
    'Seeking opportunities as a Full Stack Developer or Software Engineer where I can contribute to impactful web platforms, scalable backend services, and connected IoT solutions while continuously expanding my engineering craft.',
  email: 'vishalrr1086@gmail.com',
  web3formsKey: '8b8027af-ab73-4ff6-99ef-e28581a95bc9',
  photo: '/profile.png',
  resume: '/Vishal-R-R-Resume.pdf',
  whatsapp: '916382911459',
  whatsappMessage: 'Hi Vishal, I saw your 3D Portfolio and would like to connect!',
  linkedin: 'https://linkedin.com/in/vishal-r-r-a2533633b',
  github: 'https://github.com/Vishal220729',
};

export const EXPERIENCE = [
  {
    id: 'learndepth',
    role: 'Machine Learning Intern',
    organization: 'LearnDepth',
    duration: '13 August 2026 – 30 September 2026',
    accent: '#10b981',
    tag: 'MACHINE LEARNING',
    description:
      'Completed a structured program covering Machine Learning concepts, workflows and practical applications.',
    highlights: [
      'Structured study of core Machine Learning concepts and workflows',
      'Hands-on exploration of practical ML application pipelines',
    ],
  },
  {
    id: 'india-space-lab',
    role: 'Summer Intern',
    organization: 'India Space Lab',
    duration: '17 June 2026 – 6 July 2026',
    accent: '#059669',
    tag: 'AEROSPACE & IoT',
    description:
      'Intensive technical training across aerospace systems, satellite engineering, and remote sensing technologies.',
    highlights: [
      'Advanced Drone Technology',
      'CanSat and CubeSat programs',
      'Rocketry Science',
      'Remote Sensing and GIS',
      'Disaster Management applications',
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'ach-1',
    badge: '1ST PRIZE',
    title: 'Mini Project — Budget Home Automation',
    venue: 'Erode Sengunthar Engineering College',
    accent: '#facc15',
    type: 'award',
    description:
      'Awarded 1st Prize for designing and presenting a cost-effective Budget Home Automation mini project.',
  },
  {
    id: 'ach-2',
    badge: '2ND PRIZE',
    title: 'Project Presentation',
    venue: 'KPR College of Engineering',
    accent: '#eab308',
    type: 'award',
    description:
      'Secured 2nd Prize in the technical Project Presentation competition.',
  },
  {
    id: 'ach-3',
    badge: 'PRESENTER',
    title: 'Inter-College Project Presentations',
    venue: 'Anna University, Coimbatore & other engineering colleges',
    accent: '#f59e0b',
    type: 'participation',
    description:
      'Participated in technical project presentations at Anna University, Coimbatore and other engineering colleges.',
  },
  {
    id: 'ach-4',
    badge: 'PARTICIPANT',
    title: 'Google Solution Challenge',
    venue: 'Global Student Developer Program',
    accent: '#fbbf24',
    type: 'challenge',
    description:
      'Participated in the Google Solution Challenge building technology-driven ideas addressing real-world challenges.',
  },
];

export const CERTIFICATIONS = [
  { name: 'Infosys Springboard', accent: '#facc15' },
  { name: 'Coursera', accent: '#eab308' },
  { name: 'GUVI', accent: '#f59e0b' },
  { name: 'Mimo', accent: '#fbbf24' },
  { name: 'NxtWave', accent: '#facc15' },
  { name: 'NoviTech', accent: '#d97706' },
];

/**
 * Spatial registry for the 6 unique architectural portfolio pavilions arranged
 * organically around the curved Grand Ring Boulevard (R = 72m). East (0°) opens
 * straight onto the Off-Road Connector Road & Check-In Gate.
 */
function makeRadialDistrict(cfg) {
  const rad = (cfg.angleDeg * Math.PI) / 180;
  const cx = Math.cos(rad);
  const sz = Math.sin(rad);
  const r = (d) => [+(cx * d).toFixed(1), 0, +(sz * d).toFixed(1)];
  const pos = r(100);
  const camAng = ((cfg.angleDeg + 12) * Math.PI) / 180;
  return {
    ...cfg,
    position: pos,
    compoundCenter: pos,
    gatePosition: r(82),
    padPosition: r(86),
    cameraPos: [+(Math.cos(camAng) * 63).toFixed(1), 11.5, +(Math.sin(camAng) * 63).toFixed(1)],
    cameraTarget: [pos[0], cfg.height * 0.42, pos[2]],
    rotationY: Math.atan2(-pos[0], -pos[2]),
    radius: 11.5,
  };
}

export const DISTRICTS = [
  makeRadialDistrict({
    id: 'about',
    label: 'ABOUT ME',
    shortLabel: 'HOME',
    code: 'HOME 01',
    subtitle: 'My Home & Personal Story',
    color: '#d97706',
    angleDeg: -140,
    shape: 'home',
    height: 11,
  }),
  makeRadialDistrict({
    id: 'projects',
    label: 'PROJECTS',
    shortLabel: 'LAB',
    code: 'LAB 02',
    subtitle: 'Innovation Studio & Builds',
    color: '#0ea5e9',
    angleDeg: -40,
    shape: 'lab',
    height: 16,
  }),
  makeRadialDistrict({
    id: 'achievements',
    label: 'ACHIEVEMENTS',
    shortLabel: 'HALL',
    code: 'HALL 03',
    subtitle: 'Honors & Trophy Pavilion',
    color: '#eab308',
    angleDeg: 180,
    shape: 'hall',
    height: 18,
  }),
  makeRadialDistrict({
    id: 'contact',
    label: 'CONTACT',
    shortLabel: 'OFFICE',
    code: 'OFF 04',
    subtitle: 'Executive Office & Reception',
    color: '#dc2626',
    angleDeg: 40,
    shape: 'office',
    height: 22,
  }),
  makeRadialDistrict({
    id: 'experience',
    label: 'EXPERIENCE',
    shortLabel: 'COMPANY',
    code: 'HQ 05',
    subtitle: 'Corporate Tech Company Campus',
    color: '#059669',
    angleDeg: 140,
    shape: 'company',
    height: 20,
  }),
  makeRadialDistrict({
    id: 'skills',
    label: 'SKILLS',
    shortLabel: 'TECH HUB',
    code: 'HUB 06',
    subtitle: 'Engineering & Tech Center',
    color: '#4f46e5',
    angleDeg: -90,
    shape: 'hub',
    height: 21,
  }),
];
