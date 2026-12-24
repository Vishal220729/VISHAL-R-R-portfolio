import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Camera, RotateCcw } from 'lucide-react';
import { DISTRICTS } from './data/portfolio';
import { useKeyboard } from './hooks/useKeyboard';
import { useIsMobile } from './hooks/useIsMobile';
import LoadingScreen from './components/LoadingScreen';
import World from './components/World';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ParkingUI from './components/ParkingUI';
import { game, startLevel, exitGame } from './game/parking';
import {
  CHECKPOINTS,
  ISLAND,
  OFFROAD_LEVELS,
  getActiveLevel,
  isInOffroad,
  offroadGate,
  resetTrailState,
  setOffroadLevel,
  trailState,
} from './game/offroad';
import RouteMap from './components/RouteMap';
import VisitorGateModal from './components/VisitorGateModal';

const CAMERA_ANGLES = [
  { id: 'chase', label: 'CHASE' },
  { id: 'close', label: 'CLOSE' },
  { id: 'hood', label: 'HOOD' },
  { id: 'cockpit', label: 'COCKPIT' },
  { id: 'orbit', label: '360°' },
  { id: 'showcase', label: 'AUTO 360°' },
  { id: 'drone', label: 'DRONE' },
  { id: 'side', label: 'SIDE' },
];

const SURFACE_META = {
  asphalt: { label: 'ASPHALT', color: '#94a3b8' },
  dirt: { label: 'DIRT TRAIL', color: '#f59e0b' },
  mud: { label: 'MUD BOG', color: '#d97706' },
  water: { label: 'RIVER FORD', color: '#38bdf8' },
  grass: { label: 'MOUNTAIN', color: '#86efac' },
};

function OffroadTimerBadge() {
  const [, redraw] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const lastSigRef = useRef('');
  useEffect(() => {
    const t = setInterval(() => {
      const sig = `${trailState.level}|${trailState.version}|${trailState.nextCp}|${Math.floor(trailState.lapTime * 10)}|${trailState.finishedFlash > 0}|${trailState.levelUpFlash > 0}|${trailState.bestLap}|${offroadGate.visitorName}`;
      if (sig !== lastSigRef.current) {
        lastSigRef.current = sig;
        redraw((n) => n + 1);
      }
    }, 120);
    return () => clearInterval(t);
  }, []);
  const fmt = (s) => `${s.toFixed(1)}s`;
  const lvl = getActiveLevel();
  const totalCps = CHECKPOINTS.length;
  const pickLevel = (idx) => {
    setOffroadLevel(idx, { announce: true, teleport: true });
    setPickerOpen(false);
    redraw((n) => n + 1);
  };

  return (
    <>
      <div className="offroad-timer-wrap">
        <div className="offroad-timer-pill">
          <button
            type="button"
            className="offroad-nav-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              pickLevel(trailState.level - 1);
            }}
            title="Previous Map Level"
          >
            ‹
          </button>
          <button
            type="button"
            className="offroad-level-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              setPickerOpen((o) => !o);
            }}
            title="Choose from 15 Off-Road Maps"
          >
            LVL {lvl.id}/15
          </button>
          <span className="offroad-map-name">{lvl.name}</span>
          <button
            type="button"
            className="offroad-nav-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              pickLevel(trailState.level + 1);
            }}
            title="Next Map Level"
          >
            ›
          </button>
          <span className="offroad-sep">|</span>
          <span>{`CP ${trailState.nextCp}/${totalCps}`}</span>
          <strong>{fmt(trailState.lapTime)}</strong>
          {trailState.bestLap !== null && <small>BEST {fmt(trailState.bestLap)}</small>}
        </div>

        {pickerOpen && (
          <div className="offroad-level-drawer">
            <div className="offroad-drawer-head">
              <span>SELECT OFF-ROAD MAP (15 LEVELS)</span>
              <button type="button" onClick={() => setPickerOpen(false)}>✕</button>
            </div>
            <div className="offroad-drawer-grid">
              {OFFROAD_LEVELS.map((l, idx) => {
                const done = trailState.completed[idx] != null;
                const active = idx === trailState.level;
                return (
                  <button
                    key={l.id}
                    type="button"
                    className={`offroad-lvl-card ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                    onClick={() => pickLevel(idx)}
                  >
                    <span className="offroad-lvl-dot" style={{ background: l.palette.water }} />
                    <div>
                      <strong>LVL {l.id} • {l.name}</strong>
                      <small>{done ? `✓ Best ${fmt(trailState.completed[idx])}` : l.biome}</small>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {trailState.levelUpFlash > 0 && trailState.levelUpText && (
        <div className="offroad-levelup-toast">
          <span>NEW MAP UNLOCKED</span>
          <strong>{trailState.levelUpText}</strong>
        </div>
      )}
    </>
  );
}
import DriveExtras from './components/DriveExtras';
import MobileControls from './components/MobileControls';
import AboutPanel from './components/AboutPanel';
import ProjectPanel from './components/ProjectPanel';
import SkillsPanel from './components/SkillsPanel';
import ExperiencePanel from './components/ExperiencePanel';
import AchievementsPanel from './components/AchievementsPanel';
import ContactPanel from './components/ContactPanel';

/**
 * Error boundary providing graceful fallback if WebGL fails to initialize.
 */
class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'WebGL initialization error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--cyan)' }}>
            3D ENGINE FALLBACK
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 460 }}>
            WebGL encountered an issue ({this.state.message}). You can still explore every section using the top navigation menu.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const isMobile = useIsMobile();

  const [sceneReady, setSceneReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [mode, setMode] = useState('hero'); // 'hero' | 'drive' | 'focus'
  const [activeSection, setActiveSection] = useState(null);
  const [nearbyDistrictId, setNearbyDistrictId] = useState(null);
  const [speedData, setSpeedData] = useState({ kmh: 0, gear: 'N' });
  const [surface, setSurface] = useState('asphalt');
  const [radar, setRadar] = useState({ x: 2.2, z: 38.0, heading: 0 });
  const [resetCount, setResetCount] = useState(0);
  const [cameraIdx, setCameraIdx] = useState(0);
  const cameraAngle = CAMERA_ANGLES[cameraIdx].id;

  const [visited, setVisited] = useState([]);
  useEffect(() => {
    if (activeSection) setVisited((v) => (v.includes(activeSection) ? v : [...v, activeSection]));
  }, [activeSection]);

  const touchControlsRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
  });

  const carStateRef = useRef({
    position: new THREE.Vector3(2.2, 0.72, 38.0),
    heading: 0,
    speed: 0,
    lateralSpeed: 0,
    braking: false,
    drifting: false,
    onRoad: true,
  });

  const gateStatesRef = useRef({});
  const returnModeRef = useRef('drive');
  const nearbyIdRef = useRef(null);

  const handleSelectDistrict = useCallback((id) => {
    setActiveSection(id);
    setMode((m) => {
      if (m !== 'focus') returnModeRef.current = m;
      return 'focus';
    });
  }, []);

  const handleClosePanel = useCallback(() => {
    setActiveSection(null);
    setMode(returnModeRef.current);
  }, []);

  const handleGoHome = useCallback(() => {
    setActiveSection(null);
    setMode('hero');
  }, []);

  const handleStartDrive = useCallback(() => {
    setActiveSection(null);
    setMode('drive');
  }, []);

  const handleResetCar = useCallback(() => {
    if (game.level !== null) startLevel(game.level);
    else if (isInOffroad(carStateRef.current.position.x)) {
      resetTrailState();
      game.teleport = ISLAND.start;
    } else setResetCount((c) => c + 1);
  }, []);

  const handleGoZone = useCallback((zone) => {
    exitGame();
    resetTrailState();
    if (zone === 'offroad') {
      // Take player straight in front of the check-in gate facing east!
      game.teleport = offroadGate.unlocked ? ISLAND.start : ISLAND.gateApproach;
    } else game.teleport = [2.2, 38.0, 0];
  }, []);

  const handleSpeedChange = useCallback((kmh, gear) => {
    setSpeedData({ kmh, gear });
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleFirstDriveKey = useCallback(() => {
    if (mode === 'hero') {
      setMode('drive');
    }
  }, [mode]);

  const handleInteract = useCallback(() => {
    if (mode === 'drive' && nearbyIdRef.current) {
      handleSelectDistrict(nearbyIdRef.current);
    }
  }, [mode, handleSelectDistrict]);

  const handleCycleCamera = useCallback(() => {
    setCameraIdx((i) => (i + 1) % CAMERA_ANGLES.length);
  }, []);

  const keysRef = useKeyboard({
    onFirstDriveKey: handleFirstDriveKey,
    onInteract: handleInteract,
    onReset: handleResetCar,
    onCycleCamera: handleCycleCamera,
    disabled: mode === 'focus',
  });

  // Scroll wheel on Hero smoothly enters free-drive exploration mode
  useEffect(() => {
    const onWheel = (e) => {
      if (mode === 'hero' && Math.abs(e.deltaY) > 12) {
        setMode('drive');
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [mode]);

  // Escape closes any open information panel
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && mode === 'focus') {
        handleClosePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, handleClosePanel]);

  useEffect(() => {
    if (mode !== 'drive') exitGame();
    if (mode === 'hero' && isInOffroad(carStateRef.current.position.x)) {
      resetTrailState();
      game.teleport = [2.2, 38.0, 0];
    }
  }, [mode]);

  const nearbyDistrict = DISTRICTS.find((d) => d.id === nearbyDistrictId);

  const renderPanel = () => {
    switch (activeSection) {
      case 'about':
        return <AboutPanel onClose={handleClosePanel} />;
      case 'projects':
        return <ProjectPanel onClose={handleClosePanel} />;
      case 'skills':
        return <SkillsPanel onClose={handleClosePanel} />;
      case 'experience':
        return <ExperiencePanel onClose={handleClosePanel} />;
      case 'achievements':
        return <AchievementsPanel onClose={handleClosePanel} />;
      case 'contact':
        return <ContactPanel onClose={handleClosePanel} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-root">
      {/* Live 3D Cyberpunk World Canvas */}
      <div className="canvas-layer">
        <WebGLErrorBoundary>
          <World
            mode={mode}
            activeSection={activeSection}
            nearbyDistrictId={nearbyDistrictId}
            cameraAngle={cameraAngle}
            keysRef={keysRef}
            touchControlsRef={touchControlsRef}
            carStateRef={carStateRef}
            gateStatesRef={gateStatesRef}
            nearbyIdRef={nearbyIdRef}
            resetCount={resetCount}
            isMobile={isMobile}
            onSelectDistrict={handleSelectDistrict}
            onNearbyChange={setNearbyDistrictId}
            onSpeedChange={handleSpeedChange}
            onSurfaceChange={setSurface}
            onRadarUpdate={setRadar}
            onSceneReady={handleSceneReady}
          />
        </WebGLErrorBoundary>
      </div>

      {/* Persistent Compact Top Navbar */}
      <Navbar
        mode={mode}
        activeSection={activeSection}
        onGoHome={handleGoHome}
        onStartDrive={handleStartDrive}
        onSelectDistrict={handleSelectDistrict}
      />

      {/* Hero Overlay */}
      {mode === 'hero' && (
        <Hero
          ready={loaderDone}
          onExploreWork={() => handleSelectDistrict('projects')}
          onOpenAbout={() => handleSelectDistrict('about')}
          onStartDrive={handleStartDrive}
          onSelectDistrict={handleSelectDistrict}
        />
      )}

      {/* Active Driving HUD */}
      {mode === 'drive' && (() => {
        const inOffroad = isInOffroad(radar.x);
        return (
        <div className="drive-hud">
          {!inOffroad && <ParkingUI />}
          {inOffroad && <OffroadTimerBadge />}
          <VisitorGateModal />
          <DriveExtras kmh={speedData.kmh} visited={visited} />
          <div className="drive-speedometer">
            <span className="speed-value">{String(speedData.kmh).padStart(3, '0')}</span>
            <div className="speed-meta">
              <span className="speed-unit">KM/H</span>
              <span className="speed-gear">GEAR {speedData.gear}</span>
              <span
                className="speed-surface"
                style={{ color: (SURFACE_META[surface] || SURFACE_META.asphalt).color }}
              >
                {(SURFACE_META[surface] || SURFACE_META.asphalt).label}
              </span>
            </div>
            <button
              type="button"
              className="drive-reset-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                handleCycleCamera();
              }}
              title="Switch camera angle (C)"
              style={{ width: 'auto', padding: '0 8px', gap: 5, display: 'inline-flex', alignItems: 'center' }}
            >
              <Camera size={12} />
              <span>{CAMERA_ANGLES[cameraIdx].label}</span>
            </button>
            <button
              type="button"
              className="drive-reset-btn"
              onClick={handleResetCar}
              title="Reset car position (R)"
            >
              <RotateCcw size={12} />
              <span>R</span>
            </button>
          </div>

          <div className="drive-controls-pill">
            <span>
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> DRIVE
            </span>
            <span>
              <kbd>SPACE</kbd> BRAKE
            </span>
            <span>
              <kbd>SHIFT</kbd> BOOST
            </span>
            <span>
              <kbd>E</kbd> ENTER
            </span>
            <span>
              <kbd>C</kbd> {cameraAngle === 'orbit' ? '360° DRAG' : 'CAM'}
            </span>
            <span>
              <kbd>M</kbd> MAP
            </span>
          </div>

          <RouteMap radar={radar} visited={visited} onSelectDistrict={handleSelectDistrict} />

          {nearbyDistrict && (
            <button
              type="button"
              className="proximity-prompt"
              style={{ borderColor: nearbyDistrict.color }}
              onClick={() => handleSelectDistrict(nearbyDistrict.id)}
            >
              <span className="proximity-key" style={{ background: nearbyDistrict.color }}>
                E
              </span>
              <div className="proximity-text">
                <strong>ENTER {nearbyDistrict.label}</strong>
                <span>{nearbyDistrict.subtitle}</span>
              </div>
            </button>
          )}

          {isMobile && <MobileControls touchControlsRef={touchControlsRef} />}
        </div>
        );
      })()}

      {/* Information Panels */}
      {mode === 'focus' && renderPanel()}

      {/* Initial Cyberpunk Loading Screen */}
      {!loaderDone && (
        <LoadingScreen
          sceneReady={sceneReady}
          onComplete={() => setLoaderDone(true)}
        />
      )}
    </div>
  );
}
