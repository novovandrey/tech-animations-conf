import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {CacheAsideAnimationProps} from '@tech-animations/shared';

type NodeProps = {
  label: string;
  x: number;
  y: number;
  active: boolean;
  tone?: 'normal' | 'danger';
};

const NodeBox: React.FC<NodeProps> = ({label, x, y, active, tone = 'normal'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 18, stiffness: 130}});
  const border = tone === 'danger' ? '#fb7185' : active ? '#5eead4' : '#475569';
  const glow = active ? '0 0 34px rgba(45, 212, 191, 0.30)' : 'none';

  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: 260, height: 126,
        transform: `scale(${interpolate(enter, [0, 1], [0.88, 1])})`,
        border: `3px solid ${border}`, borderRadius: 18,
        background: '#142033', boxShadow: glow, display: 'flex', alignItems: 'center',
        justifyContent: 'center', color: '#f8fafc', fontFamily: 'Inter, Arial, sans-serif',
        fontSize: 34, fontWeight: 650, letterSpacing: '-0.02em',
      }}
    >
      {label}
    </div>
  );
};

type ArrowProps = {
  start: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  label: string;
  visibleUntil?: number;
};

const AnimatedArrow: React.FC<ArrowProps> = ({
  start, x1, y1, x2, y2, color = '#38bdf8', label, visibleUntil = 300,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [start, start + 22], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const opacity = frame < start ? 0 : frame > visibleUntil ? 0 : 1;
  const middleX = (x1 + x2) / 2;
  const middleY = (y1 + y2) / 2;

  return (
    <g opacity={opacity}>
      <line
        x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={9}
        strokeLinecap="round" markerEnd="url(#arrowhead)" strokeDasharray="1"
        pathLength="1" strokeDashoffset={1 - progress}
      />
      {progress > 0.55 && (
        <text x={middleX} y={middleY - 22} textAnchor="middle" fill="#cbd5e1" fontSize="25"
          fontFamily="Inter, Arial, sans-serif" fontWeight="600">
          {label}
        </text>
      )}
    </g>
  );
};

const steps = [
  'Client sends request',
  'Application checks cache',
  'Cache miss',
  'Application reads database',
  'Database returns data',
  'Application fills cache',
  'Application returns response',
];

export const CacheAsideAnimation: React.FC<CacheAsideAnimationProps> = (props) => {
  const frame = useCurrentFrame();
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  const activeStep = Math.min(6, Math.max(0, Math.floor((frame - 30) / 30)));
  const missActive = frame >= 90 && frame < 120;

  return (
    <AbsoluteFill style={{backgroundColor: '#08111f', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.18, backgroundImage: 'linear-gradient(#1e3a5f 1px, transparent 1px), linear-gradient(90deg, #1e3a5f 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
      <div style={{position: 'absolute', top: 86, left: 0, right: 0, textAlign: 'center', opacity: titleOpacity, color: '#f8fafc', fontFamily: 'Inter, Arial, sans-serif', fontSize: 58, fontWeight: 700, letterSpacing: '-0.035em'}}>
        {props.title}
      </div>
      <div style={{position: 'absolute', top: 166, left: 0, right: 0, textAlign: 'center', opacity: titleOpacity, color: '#94a3b8', fontFamily: 'Inter, Arial, sans-serif', fontSize: 25}}>
        Read-through flow on a cache miss
      </div>

      <svg width="1920" height="1080" style={{position: 'absolute', inset: 0}}>
        <defs>
          <marker id="arrowhead" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
            <path d="M0,0 L12,6 L0,12 z" fill="#38bdf8" />
          </marker>
        </defs>
        <AnimatedArrow start={30} x1={490} y1={513} x2={815} y2={513} label="request" />
        <AnimatedArrow start={60} x1={1105} y1={513} x2={1430} y2={513} label="lookup" />
        <AnimatedArrow start={120} x1={960} y1={595} x2={960} y2={755} label="read" />
        <AnimatedArrow start={150} x1={925} y1={755} x2={925} y2={595} color="#a78bfa" label="data" />
        <AnimatedArrow start={180} x1={1105} y1={545} x2={1430} y2={545} color="#34d399" label="write" />
        <AnimatedArrow start={210} x1={815} y1={545} x2={490} y2={545} color="#a78bfa" label="response" />
      </svg>

      <NodeBox label={props.clientLabel} x={230} y={450} active={activeStep === 0 || activeStep === 6} />
      <NodeBox label={props.applicationLabel} x={830} y={450} active={activeStep !== 2} />
      <NodeBox label={props.cacheLabel} x={1440} y={450} active={activeStep === 1 || activeStep === 2 || activeStep === 5} tone={missActive ? 'danger' : 'normal'} />
      <NodeBox label={props.databaseLabel} x={830} y={765} active={activeStep === 3 || activeStep === 4} />

      {missActive && (
        <div style={{position: 'absolute', top: 610, left: 1484, width: 172, textAlign: 'center', border: '2px solid #fb7185', borderRadius: 99, padding: '9px 12px', color: '#fda4af', fontFamily: 'Inter, Arial, sans-serif', fontSize: 24, fontWeight: 700, background: '#3b1020'}}>
          CACHE MISS
        </div>
      )}
      {props.showStepNumbers && frame >= 30 && (
        <div style={{position: 'absolute', left: 86, bottom: 78, display: 'flex', alignItems: 'center', gap: 16, color: '#e2e8f0', fontFamily: 'Inter, Arial, sans-serif'}}>
          <span style={{display: 'inline-flex', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', background: '#0f766e', fontWeight: 800, fontSize: 23}}>{activeStep + 1}</span>
          <span style={{fontSize: 30, fontWeight: 600}}>{steps[activeStep]}</span>
        </div>
      )}
      <div style={{position: 'absolute', right: 86, bottom: 82, color: '#64748b', fontFamily: 'Inter, Arial, sans-serif', fontSize: 21, letterSpacing: '0.08em', textTransform: 'uppercase'}}>Cache-aside</div>
    </AbsoluteFill>
  );
};
