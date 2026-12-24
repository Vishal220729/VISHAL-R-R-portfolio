import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import {
  Check,
  Compass,
  Flag,
  MapPin,
  Maximize2,
  Navigation,
  ParkingSquare,
  X,
  Zap,
} from 'lucide-react';
import { DISTRICTS } from '../data/portfolio';
import { exitGame, game } from '../game/parking';
import {
  CHECKPOINTS,
  ISLAND,
  JUMPS,
  TRAIL_SAMPLES,
  getActiveLevel,
  isInOffroad,
  offroadGate,
  resetTrailState,
  trailState,
} from '../game/offroad';

const SHORT_LABELS = {
  about: 'HOME',
  projects: 'LAB',
  achievements: 'HALL',
  contact: 'OFFICE',
  experience: 'COMPANY',
  skills: 'HUB',
};

const QUICK_ZONES = [
  {
    id: 'offroad',
    label: 'Off-Road Gate',
    sub: 'Connector Road & Hills',
    color: '#d97706',
    pos: ISLAND.gateApproach,
    isOffroad: true,
  },
  {
    id: 'stunt',
    label: 'Stunt Park',
    sub: 'Ramps & Overpass',
    color: '#f59e0b',
    pos: [-25, -13, 0],
  },
  {
    id: 'parking',
    label: 'Parking Game',
    sub: '5-Level Challenge',
    color: '#3b82f6',
    pos: [30, 46, 0],
  },
];

/**
 * Clean radial GPS arc along the Grand Ring Boulevard (R = 72m) from car to target!
 */
function buildRingRoute(carX, carZ, targetX, targetZ) {
  const startA = Math.atan2(carZ, carX);
  const endA = Math.atan2(targetZ, targetX);
  let delta = endA - startA;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;

  const pts = [[carX, carZ]];
  const steps = Math.max(4, Math.ceil(Math.abs(delta) / 0.2));
  for (let i = 0; i <= steps; i++) {
    const a = startA + (delta * i) / steps;
    pts.push([Math.cos(a) * 72, Math.sin(a) * 72]);
  }
  pts.push([targetX, targetZ]);
  return pts;
}

function getDriveTeleport(district) {
  const [gx, , gz] = district.gatePosition;
  const [px, , pz] = district.position;
  // Place car smoothly on the Ring Boulevard at R=72 facing straight into the pavilion!
  const ang = Math.atan2(pz, px);
  const x = Math.cos(ang) * 72;
  const z = Math.sin(ang) * 72;
  const heading = Math.atan2(-(gx - x), -(gz - z));
  return [x, z, heading];
}

function CityMapSvg({
  radar,
  visited,
  targetId,
  onSelectDistrict,
  expanded = false,
}) {
  const size = expanded ? 560 : 200;
  const half = size / 2;
  const pad = expanded ? 28 : 10;
  const scale = (size - pad * 2) / 260;

  const toX = (wx) => half + THREE.MathUtils.clamp(wx, -130, 130) * scale;
  const toY = (wz) => half + THREE.MathUtils.clamp(wz, -130, 130) * scale;

  const carX = toX(radar.x);
  const carY = toY(radar.z);
  const deg = (-radar.heading * 180) / Math.PI;

  const activeTarget = useMemo(() => {
    if (targetId) {
      const d = DISTRICTS.find((x) => x.id === targetId);
      if (d) return { x: d.gatePosition[0], z: d.gatePosition[2], color: d.color, id: d.id };
      const q = QUICK_ZONES.find((x) => x.id === targetId && !x.isOffroad);
      if (q) return { x: q.pos[0], z: q.pos[1], color: q.color, id: q.id };
    }
    const unvisited = DISTRICTS.filter((d) => !visited.includes(d.id));
    const pool = unvisited.length > 0 ? unvisited : DISTRICTS;
    let best = pool[0];
    let bestDist = Infinity;
    for (const d of pool) {
      const dist = Math.hypot(d.gatePosition[0] - radar.x, d.gatePosition[2] - radar.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best ? { x: best.gatePosition[0], z: best.gatePosition[2], color: best.color, id: best.id } : null;
  }, [targetId, visited, radar.x, radar.z]);

  const routePoints = useMemo(() => {
    if (!activeTarget) return '';
    return buildRingRoute(radar.x, radar.z, activeTarget.x, activeTarget.z)
      .map(([x, z]) => `${toX(x).toFixed(1)},${toY(z).toFixed(1)}`)
      .join(' ');
  }, [activeTarget, radar.x, radar.z, scale, half]);

  const roadW = 18 * scale;
  const uid = expanded ? 'full' : 'mini';

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={expanded ? 'fullmap-svg' : 'minimap-svg'}>
      <defs>
        <filter id={`glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={expanded ? '3' : '1.4'} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Lush organic park ground */}
      <rect x="0" y="0" width={size} height={size} rx={expanded ? 16 : 10} fill="#14201b" />
      <circle
        cx={half}
        cy={half}
        r={122 * scale}
        fill="#1e2d26"
        stroke="rgba(148,163,184,0.34)"
        strokeWidth={expanded ? 2 : 1.1}
      />

      {/* Inner activity quadrants */}
      {[
        [-30, -30, 'RAMPS'],
        [30, -30, 'BRIDGE'],
      ].map(([bx, bz, lbl]) => (
        <g key={`${bx}-${bz}`}>
          <rect
            x={toX(bx - 16)}
            y={toY(bz - 16)}
            width={32 * scale}
            height={32 * scale}
            rx={expanded ? 8 : 3}
            fill="rgba(71,85,105,0.42)"
            stroke="rgba(245,158,11,0.4)"
            strokeWidth={expanded ? 1.2 : 0.6}
          />
          {expanded && (
            <text
              x={toX(bx)}
              y={toY(bz) + 3}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="rgba(253,224,71,0.78)"
            >
              {lbl}
            </text>
          )}
        </g>
      ))}

      {/* East connector road exit -> Off-Road Check-In Gate */}
      <line
        x1={toX(72)}
        y1={toY(0)}
        x2={toX(130)}
        y2={toY(0)}
        stroke="#0f172a"
        strokeWidth={roadW + (expanded ? 2 : 1)}
      />
      <line
        x1={toX(72)}
        y1={toY(0)}
        x2={toX(130)}
        y2={toY(0)}
        stroke="#475569"
        strokeWidth={roadW}
      />
      <polygon
        points={`${toX(124)},${toY(-7)} ${toX(130)},${toY(0)} ${toX(124)},${toY(7)}`}
        fill={offroadGate.unlocked ? '#22c55e' : '#f59e0b'}
      />

      {/* 4 Radial Boulevards */}
      {[
        [0, -64, 0, 64],
        [-64, 0, 64, 0],
      ].map(([x1, z1, x2, z2], i) => (
        <React.Fragment key={i}>
          <line
            x1={toX(x1)}
            y1={toY(z1)}
            x2={toX(x2)}
            y2={toY(z2)}
            stroke="#0f172a"
            strokeWidth={16.5 * scale + (expanded ? 2 : 1)}
          />
          <line
            x1={toX(x1)}
            y1={toY(z1)}
            x2={toX(x2)}
            y2={toY(z2)}
            stroke="#475569"
            strokeWidth={16.5 * scale}
          />
        </React.Fragment>
      ))}

      {/* Curved Grand Ring Boulevard (R = 72m) */}
      <circle
        cx={half}
        cy={half}
        r={72 * scale}
        fill="none"
        stroke="#0f172a"
        strokeWidth={roadW + (expanded ? 2.4 : 1.2)}
      />
      <circle
        cx={half}
        cy={half}
        r={72 * scale}
        fill="none"
        stroke="#3f4b5b"
        strokeWidth={roadW}
      />
      <circle
        cx={half}
        cy={half}
        r={72 * scale}
        fill="none"
        stroke="rgba(250,204,21,0.58)"
        strokeWidth={expanded ? 1.4 : 0.6}
        strokeDasharray={expanded ? '8 6' : '4 3'}
      />

      {/* Central Turquoise Fountain Roundabout */}
      <circle
        cx={half}
        cy={half}
        r={17 * scale}
        fill="#34373e"
        stroke="#0f172a"
        strokeWidth={expanded ? 1.5 : 0.8}
      />
      <circle
        cx={half}
        cy={half}
        r={10.5 * scale}
        fill="#38bdf8"
        stroke="#e2e8f0"
        strokeWidth={expanded ? 1.5 : 0.7}
      />
      {expanded && (
        <text
          x={half}
          y={half + 3}
          textAnchor="middle"
          fontSize="7"
          fontWeight="900"
          fill="#0f172a"
        >
          VR
        </text>
      )}

      {/* GPS dashed curved navigation path */}
      {routePoints && activeTarget && (
        <polyline
          points={routePoints}
          fill="none"
          stroke={activeTarget.color || '#38bdf8'}
          strokeWidth={expanded ? 3.5 : 1.8}
          strokeDasharray={expanded ? '9 6' : '4 3'}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
          filter={`url(#glow-${uid})`}
          className="gps-route-line"
        />
      )}

      {/* Parking Game Blue "P" Badge */}
      <g>
        <rect
          x={toX(30) - (expanded ? 10 : 4.8)}
          y={toY(34) - (expanded ? 10 : 4.8)}
          width={expanded ? 20 : 9.6}
          height={expanded ? 20 : 9.6}
          rx={expanded ? 5 : 2.5}
          fill="#2563eb"
          stroke="#ffffff"
          strokeWidth={expanded ? 1.6 : 0.9}
        />
        <text
          x={toX(30)}
          y={toY(34) + (expanded ? 4 : 2.3)}
          textAnchor="middle"
          fontSize={expanded ? '11' : '6'}
          fontWeight="900"
          fill="#ffffff"
        >
          P
        </text>
      </g>

      {expanded && (
        <text
          x={toX(104)}
          y={toY(-16)}
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="800"
          fill={offroadGate.unlocked ? '#86efac' : '#fde68a'}
        >
          {offroadGate.unlocked ? 'OFF-ROAD →' : 'GATE →'}
        </text>
      )}

      {/* 6 Unique Radial Portfolio Landmarks */}
      {DISTRICTS.map((d) => {
        const [px, , pz] = d.position;
        const isDone = visited.includes(d.id);
        const isTarget = activeTarget?.id === d.id;
        const sx = toX(px);
        const sy = toY(pz);
        const short = SHORT_LABELS[d.id] || d.shortLabel;

        return (
          <g
            key={d.id}
            onClick={() => onSelectDistrict?.(d.id)}
            style={{ cursor: 'pointer' }}
            className="map-apt-group"
          >
            <title>{`${d.code}: ${d.label}${isDone ? ' (Visited)' : ''}`}</title>

            <circle
              cx={sx}
              cy={sy}
              r={expanded ? 18 : 7.5}
              fill={isTarget ? `${d.color}44` : `${d.color}28`}
              stroke={d.color}
              strokeWidth={expanded ? (isTarget ? 2.8 : 1.8) : isTarget ? 1.4 : 0.9}
            />
            {isTarget && (
              <circle
                cx={sx}
                cy={sy}
                r={expanded ? 22 : 9.5}
                fill="none"
                stroke={d.color}
                strokeWidth={expanded ? 2 : 1}
                opacity="0.7"
                className="map-target-pulse"
              />
            )}
            <circle
              cx={sx}
              cy={sy}
              r={expanded ? 10 : 4.2}
              fill={d.color}
              stroke="#ffffff"
              strokeWidth={expanded ? 1.8 : 0.8}
            />
            <text
              x={sx}
              y={sy + (expanded ? 3.5 : 1.7)}
              textAnchor="middle"
              fontSize={expanded ? '9' : '4.2'}
              fontWeight="900"
              fill="#ffffff"
            >
              {isDone ? '✓' : d.code.match(/\d+/)?.[0] || ''}
            </text>

            <text
              x={sx}
              y={pz < -80 ? sy + (expanded ? 30 : 12.5) : pz > 50 ? sy - (expanded ? 23 : 9.5) : sy + (expanded ? 30 : 13)}
              textAnchor="middle"
              fontSize={expanded ? '9' : '5.6'}
              fontWeight="800"
              letterSpacing="0.4"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth={expanded ? '2.5' : '1.6'}
              paintOrder="stroke"
            >
              {expanded ? d.shortLabel : short}
            </text>
          </g>
        );
      })}

      {/* Fortuner GPS Arrow */}
      <g transform={`translate(${carX}, ${carY}) rotate(${deg})`}>
        <polygon
          points={`0,${expanded ? -26 : -11} ${expanded ? -9 : -4.5},${expanded ? -4 : -2} ${expanded ? 9 : 4.5},${expanded ? -4 : -2}`}
          fill="rgba(56,189,248,0.22)"
        />
        <circle r={expanded ? 11 : 5} fill="rgba(14,165,233,0.25)" />
        <polygon
          points={expanded ? '0,-10 7,7 0,3 -7,7' : '0,-5.4 3.9,3.8 0,1.6 -3.9,3.8'}
          fill="#ffffff"
          stroke="#0ea5e9"
          strokeWidth={expanded ? 1.8 : 1}
        />
      </g>
    </svg>
  );
}

function OffroadMapSvg({ radar, expanded = false }) {
  const size = expanded ? 520 : 200;
  const half = size / 2;
  const pad = expanded ? 28 : 10;
  const scale = (size - pad * 2) / (ISLAND.half * 2);
  const cfg = getActiveLevel();

  const toX = (lx) => half + THREE.MathUtils.clamp(lx, -ISLAND.half, ISLAND.half) * scale;
  const toY = (lz) => half + THREE.MathUtils.clamp(lz, -ISLAND.half, ISLAND.half) * scale;
  const loopPts = TRAIL_SAMPLES.map(([lx, lz]) => `${toX(lx).toFixed(1)},${toY(lz).toFixed(1)}`).join(' ');
  const carX = toX(radar.x - ISLAND.cx);
  const carY = toY(radar.z - ISLAND.cz);
  const deg = (-radar.heading * 180) / Math.PI;
  const nextCp = CHECKPOINTS[trailState.nextCp % CHECKPOINTS.length];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={expanded ? 'fullmap-svg' : 'minimap-svg'}>
      <rect x="0" y="0" width={size} height={size} rx={expanded ? 16 : 10} fill={cfg.palette.mapBg || '#162519'} />
      <ellipse
        cx={toX(cfg.ridge.x)}
        cy={toY(cfg.ridge.z)}
        rx={46 * scale}
        ry={26 * scale}
        fill="rgba(148,163,184,0.22)"
        stroke="rgba(226,232,240,0.2)"
        strokeWidth="1"
      />
      <rect
        x={toX(cfg.water.x - cfg.water.width)}
        y={toY(cfg.water.z - cfg.water.span * 0.72)}
        width={cfg.water.width * 2 * scale}
        height={cfg.water.span * 1.44 * scale}
        rx={expanded ? 20 : 8}
        fill={cfg.palette.water}
        fillOpacity="0.34"
      />
      <circle
        cx={toX(cfg.mud.x)}
        cy={toY(cfg.mud.z)}
        r={cfg.mud.radius * 0.85 * scale}
        fill={cfg.palette.mud}
        fillOpacity="0.88"
        stroke="rgba(217,119,6,0.35)"
        strokeWidth="1"
      />
      <line
        x1={toX(-120)}
        y1={toY(0)}
        x2={toX(-86)}
        y2={toY(0)}
        stroke={cfg.palette.dirt}
        strokeWidth={expanded ? 11 : 4.5}
      />
      <polygon
        points={loopPts}
        fill="none"
        stroke={cfg.palette.dirtDark}
        strokeWidth={expanded ? 16 : 7}
        strokeLinejoin="round"
      />
      <polygon
        points={loopPts}
        fill="none"
        stroke={cfg.palette.dirt}
        strokeWidth={expanded ? 11 : 4.5}
        strokeLinejoin="round"
      />
      {JUMPS.map((j, i) => (
        <circle
          key={i}
          cx={toX(j.x - ISLAND.cx)}
          cy={toY(j.z - ISLAND.cz)}
          r={expanded ? 6 : 2.8}
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth="1"
        />
      ))}
      <circle
        cx={toX(CHECKPOINTS[0].x - ISLAND.cx)}
        cy={toY(CHECKPOINTS[0].z - ISLAND.cz)}
        r={expanded ? 8 : 3.6}
        fill="#22c55e"
        stroke="#ffffff"
        strokeWidth="1.2"
      />
      {nextCp && (
        <circle
          cx={toX(nextCp.x - ISLAND.cx)}
          cy={toY(nextCp.z - ISLAND.cz)}
          r={expanded ? 9 : 4.2}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={expanded ? 2.6 : 1.4}
          className="map-target-pulse"
        />
      )}
      {expanded && (
        <g fontSize="9.5" fontWeight="800" fill="#f8fafc" textAnchor="middle">
          <text x={toX(cfg.ridge.x)} y={toY(cfg.ridge.z)}>RIDGE</text>
          <text x={toX(cfg.water.x)} y={toY(cfg.water.z)} fill="#bae6fd">RIVER</text>
          <text x={toX(cfg.mud.x)} y={toY(cfg.mud.z) + 3} fill="#fde68a">MUD</text>
          <text x={toX(-86)} y={toY(-14)} fill="#86efac">GATE</text>
          <text x={half} y={20} fill="#fde047" fontSize="11">
            {`LVL ${cfg.id}/15 • ${cfg.name.toUpperCase()}`}
          </text>
        </g>
      )}
      <g transform={`translate(${carX}, ${carY}) rotate(${deg})`}>
        <circle r={expanded ? 12 : 5.5} fill="rgba(14,165,233,0.26)" />
        <polygon
          points={expanded ? '0,-11 8,8 0,3.5 -8,8' : '0,-5.5 4,4 0,1.8 -4,4'}
          fill="#ffffff"
          stroke="#0ea5e9"
          strokeWidth={expanded ? 1.8 : 1}
        />
      </g>
    </svg>
  );
}

export default function RouteMap({ radar, visited, onSelectDistrict }) {
  const [expanded, setExpanded] = useState(false);
  const [pinnedId, setPinnedId] = useState(null);
  const [levelVersion, setLevelVersion] = useState(trailState.version);
  const inOffroad = isInOffroad(radar.x);

  useEffect(() => {
    if (!inOffroad) return undefined;
    const id = setInterval(() => {
      if (trailState.version !== levelVersion) setLevelVersion(trailState.version);
    }, 180);
    return () => clearInterval(id);
  }, [inOffroad, levelVersion]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'KeyM' && !e.repeat) setExpanded((v) => !v);
      else if (e.key === 'Escape' && expanded) setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const teleportTo = (pos) => {
    exitGame();
    resetTrailState();
    game.teleport = pos;
    setExpanded(false);
  };

  const handleOpenDistrict = (id) => {
    setExpanded(false);
    onSelectDistrict?.(id);
  };

  const handleDriveToDistrict = (district) => {
    setPinnedId(district.id);
    teleportTo(getDriveTeleport(district));
  };

  const nearestLabel = useMemo(() => {
    if (inOffroad) {
      const lvl = getActiveLevel();
      return `LVL ${lvl.id}/15 · CP ${trailState.nextCp}/${CHECKPOINTS.length}`;
    }
    if (pinnedId) {
      const target = DISTRICTS.find((d) => d.id === pinnedId);
      if (target) {
        const dist = Math.round(Math.hypot(target.gatePosition[0] - radar.x, target.gatePosition[2] - radar.z));
        return `${target.shortLabel} · ${dist}m`;
      }
    }
    const unvisited = DISTRICTS.filter((d) => !visited.includes(d.id));
    if (unvisited.length === 0) return 'ALL VISITED';
    let best = unvisited[0];
    let bestDist = Infinity;
    for (const d of unvisited) {
      const dist = Math.hypot(d.gatePosition[0] - radar.x, d.gatePosition[2] - radar.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return `${best.shortLabel} · ${Math.round(bestDist)}m`;
  }, [inOffroad, pinnedId, visited, radar.x, radar.z, levelVersion]);

  return (
    <>
      <div className="drive-minimap" aria-label={inOffroad ? 'Mountain Off-Road GPS' : 'Grand Boulevard GPS'}>
        <div className="minimap-header">
          <span className="minimap-compass">N</span>
          <span className="minimap-title">{nearestLabel}</span>
          <button
            type="button"
            className="minimap-expand-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              setExpanded(true);
            }}
            title="Expand Map (M)"
            aria-label="Open full map"
          >
            <Maximize2 size={11} />
          </button>
        </div>

        <div className="minimap-canvas">
          {inOffroad ? (
            <OffroadMapSvg radar={radar} />
          ) : (
            <CityMapSvg
              radar={radar}
              visited={visited}
              targetId={pinnedId}
              onSelectDistrict={onSelectDistrict}
            />
          )}
        </div>

        <div className="minimap-footer">
          <span className="minimap-kbd">M</span>
          <span>FULL MAP</span>
        </div>
      </div>

      {expanded && (
        <div className="fullmap-backdrop" onClick={() => setExpanded(false)}>
          <div
            className="fullmap-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Interactive Boulevard Map"
          >
            <div className="fullmap-topbar">
              <div className="fullmap-heading">
                <Compass size={18} style={{ color: '#38bdf8' }} />
                <div>
                  <h3>{inOffroad ? `LVL ${getActiveLevel().id}/15 · ${getActiveLevel().name.toUpperCase()}` : 'GRAND BOULEVARD MAP'}</h3>
                  <span>
                    {inOffroad
                      ? `${getActiveLevel().biome} • ${CHECKPOINTS.length} checkpoints • ${JUMPS.length} jumps`
                      : `Explored ${visited.length}/${DISTRICTS.length} landmarks • Curved Ring Boulevard + Off-Road Gate`}
                  </span>
                </div>
              </div>
              <button type="button" className="panel-close-btn" onClick={() => setExpanded(false)}>
                <X size={15} />
                <span>CLOSE</span>
              </button>
            </div>

            <div className="fullmap-body">
              <div className="fullmap-canvas-wrap">
                {inOffroad ? (
                  <OffroadMapSvg radar={radar} expanded />
                ) : (
                  <CityMapSvg
                    radar={radar}
                    visited={visited}
                    targetId={pinnedId}
                    onSelectDistrict={handleOpenDistrict}
                    expanded
                  />
                )}
              </div>

              <div className="fullmap-sidebar">
                <div className="fullmap-section-label">
                  <MapPin size={12} />
                  <span>PORTFOLIO LANDMARKS</span>
                </div>
                <div className="fullmap-list">
                  {DISTRICTS.map((d) => {
                    const isDone = visited.includes(d.id);
                    const dist = Math.round(
                      Math.hypot(d.gatePosition[0] - radar.x, d.gatePosition[2] - radar.z)
                    );
                    const isPinned = pinnedId === d.id;
                    return (
                      <div
                        key={d.id}
                        className={`fullmap-item ${isPinned ? 'is-pinned' : ''}`}
                        style={{ '--item-color': d.color }}
                      >
                        <div className="fullmap-item-info">
                          <span className="fullmap-dot" style={{ background: d.color }}>
                            {isDone ? <Check size={10} /> : d.code.match(/\d+/)?.[0] || ''}
                          </span>
                          <div>
                            <strong>{d.label}</strong>
                            <small>{inOffroad ? d.code : `${d.code} · ${dist}m away`}</small>
                          </div>
                        </div>
                        <div className="fullmap-item-actions">
                          <button
                            type="button"
                            className="fullmap-act-btn"
                            onClick={() => handleDriveToDistrict(d)}
                            title="Teleport onto Ring Boulevard outside landmark"
                          >
                            <Navigation size={11} />
                            <span>GO</span>
                          </button>
                          <button
                            type="button"
                            className="fullmap-act-btn is-open"
                            onClick={() => handleOpenDistrict(d.id)}
                          >
                            OPEN
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="fullmap-section-label" style={{ marginTop: 10 }}>
                  <Zap size={12} />
                  <span>ACTIVITY ZONES</span>
                </div>
                <div className="fullmap-zones">
                  {QUICK_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      className="fullmap-zone-btn"
                      onClick={() => teleportTo(z.pos)}
                    >
                      <span className="fullmap-zone-icon" style={{ background: `${z.color}28`, color: z.color }}>
                        {z.id === 'parking' ? (
                          <ParkingSquare size={14} />
                        ) : z.id === 'stunt' ? (
                          <Zap size={14} />
                        ) : (
                          <Flag size={14} />
                        )}
                      </span>
                      <div>
                        <strong>{z.label}</strong>
                        <small>{z.sub}</small>
                      </div>
                    </button>
                  ))}
                  {inOffroad && (
                    <button
                      type="button"
                      className="fullmap-zone-btn"
                      onClick={() => teleportTo([2.2, 38.0, 0])}
                    >
                      <span className="fullmap-zone-icon" style={{ background: 'rgba(14,165,233,0.2)', color: '#38bdf8' }}>
                        <Compass size={14} />
                      </span>
                      <div>
                        <strong>Back to City</strong>
                        <small>Grand Boulevard Spawn</small>
                      </div>
                    </button>
                  )}
                </div>

                <div className="fullmap-legend">
                  <span><i style={{ background: '#3f4b5b' }} /> Ring Blvd</span>
                  <span><i style={{ background: '#38bdf8' }} /> Fountain</span>
                  <span><i style={{ background: '#2563eb' }} /> Parking</span>
                  <span><i style={{ background: '#f59e0b' }} /> Off-Road Gate</span>
                  <span><i style={{ background: '#22c55e' }} /> Visited</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
