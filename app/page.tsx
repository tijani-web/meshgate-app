'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { memo, useMemo } from 'react';

import PillNav from '@/components/PillNav';
import type { PillNavItem } from '@/components/PillNav';
import './landing.css'; 

const DarkVeil = dynamic(() => import('@/components/DarkVeil'), { 
  ssr: false,
  loading: () => null // Optional loading fallback
});

// ============================================================================
// Constants
// ============================================================================

const NAV_ITEMS: PillNavItem[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Users', href: '/dashboard/users' },
  { label: 'Services', href: '/dashboard/services' },
  { label: 'Queues', href: '/dashboard/queues' },
];

const STATS = [
  { label: 'Services Monitored', value: 'Real-time' },
  { label: 'Queue Visibility', value: 'RabbitMQ' },
  { label: 'Registry', value: 'Eureka' },
  { label: 'Auth', value: 'OAuth2' },
];

const MICROSERVICES = [
  { label: 'Auth', port: ':8086', color: '#f59e0b' },
  { label: 'User', port: ':8082', color: '#00d4ff' },
  { label: 'Billing', port: ':8084', color: '#a78bfa' },
  { label: 'Notification', port: ':8083', color: '#34d399' },
];

const DATA_LAYER = [
  { label: 'PostgreSQL', port: ':5432', color: '#60a5fa' },
  { label: 'Redis', port: ':6379', color: '#f87171' },
  { label: 'Kafka', port: ':9092', color: '#fb923c' },
];

const LEGEND_ITEMS = [
  { color: '#f59e0b', label: 'Reverse Proxy' },
  { color: '#00d4ff', label: 'Gateway / Core' },
  { color: '#7c3aed', label: 'Message Broker' },
  { color: '#22c55e', label: 'Service Registry' },
  { color: '#a78bfa', label: 'Microservices' },
  { color: '#60a5fa', label: 'Data Layer' },
];

// ============================================================================
// Optimized Components (Memoized)
// ============================================================================

interface DiagramNodeProps {
  label: string;
  port: string;
  color: string;
  highlight?: boolean;
  small?: boolean;
  icon?: string;
}

const DiagramNode = memo(function DiagramNode({ 
  label, 
  port, 
  color, 
  highlight = false, 
  small = false, 
  icon 
}: DiagramNodeProps) {
  // Use CSS custom properties for dynamic colors
  const style = {
    '--color': color,
    '--color-highlight': `${color}30`,
    '--color-border': `${color}20`,
    '--color-inset': `${color}25`,
    '--color-glow': `${color}10`,
    '--color-line': `${color}80`,
    '--color-shadow': `${color}60`,
  } as React.CSSProperties;

  return (
    <div
      className={`diagram-node ${small ? 'diagram-node-small' : 'diagram-node-default'} ${highlight ? 'node-highlight' : 'node-glow'}`}
      style={style}
    >
      {highlight && <div className="node-highlight-line" />}

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
        <span className={`node-dot ${small ? 'node-dot-small' : ''}`} style={{ background: color }} />
        {icon && <span style={{ fontSize: small ? '0.6rem' : '0.7rem', opacity: 0.7 }}>{icon}</span>}
      </div>

      <span className={`node-label ${small ? 'node-label-small' : ''}`} style={{ color }}>
        {label}
      </span>

      <span className="node-port" style={{ color: `${color}70` }}>
        {port}
      </span>
    </div>
  );
});

// ----------------------------------------------------------------------------
// TravelDot Component (Optimized)
// ----------------------------------------------------------------------------

interface TravelDotProps {
  color: string;
  delay?: number;
  duration?: number;
  vertical?: boolean;
}

const TravelDot = memo(function TravelDot({ 
  color, 
  delay = 0, 
  duration = 2.5, 
  vertical = true 
}: TravelDotProps) {
  const style = {
    '--color': color,
    '--delay': `${delay}s`,
    '--duration': `${duration}s`,
  } as React.CSSProperties;

  return (
    <div
      className={`travel-dot ${vertical ? 'travel-dot-vertical' : 'travel-dot-horizontal'}`}
      style={{ ...style, background: color, boxShadow: `0 0 8px ${color}, 0 0 16px ${color}80` }}
    />
  );
});

// ----------------------------------------------------------------------------
// VConnector Component (Optimized)
// ----------------------------------------------------------------------------

interface VConnectorProps {
  color?: string;
  height?: number;
  dotDelay?: number;
}

const VConnector = memo(function VConnector({ 
  color = 'rgba(0,212,255,0.5)', 
  height = 32, 
  dotDelay = 0 
}: VConnectorProps) {
  const style = {
    '--color': color,
    '--color-fade': color.replace(/[\d.]+\)$/, '0.2)'),
    height: `${height}px`
  } as React.CSSProperties;

  return (
    <div className="connector-v" style={style}>
      <div className="connector-junction connector-junction-top" style={{ background: color }} />
      
      <div className="connector-line-v">
        <TravelDot color={color} delay={dotDelay} vertical={true} />
      </div>

      <div className="connector-junction connector-junction-bottom" style={{ background: color }} />
    </div>
  );
});

// ----------------------------------------------------------------------------
// SplitConnector Component (Optimized)
// ----------------------------------------------------------------------------

interface SplitConnectorProps {
  branches: Array<{ color: string; label: string; width: number }>;
  color?: string;
}

const SplitConnector = memo(function SplitConnector({ branches, color = '#00d4ff' }: SplitConnectorProps) {
  const totalWidth = useMemo(() => 
    branches.reduce((a, b) => a + b.width, 0) + (branches.length - 1) * 16,
    [branches]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: totalWidth, maxWidth: '100%' }}>
      <VConnector color={`${color}70`} height={24} dotDelay={0.5} />

      <div style={{ position: 'relative', width: '100%', height: '1px' }}>
        <div className="split-connector-horizontal" style={{ '--color': `${color}40` } as React.CSSProperties} />
        
        <div style={{ position: 'relative', width: '100%', height: '1px', overflow: 'visible' }}>
          <TravelDot color={color} delay={1} duration={3} vertical={false} />
        </div>

        {branches.map((branch, index) => {
          const position = branches
            .slice(0, index)
            .reduce((acc, br) => acc + br.width, 0) + (index * 16) + branch.width / 2;
          const leftPosition = (position / totalWidth) * 100;

          return (
            <div
              key={index}
              className="split-connector-junction"
              style={{
                left: `${leftPosition}%`,
                '--color': branch.color,
                '--color-glow': `${branch.color}60`,
                background: branch.color
              } as React.CSSProperties}
            />
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        {branches.map((branch, index) => (
          <div key={index} style={{ width: branch.width, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', overflow: 'visible', height: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="connector-line-v" style={{ height: '24px', '--color': `${branch.color}50`, '--color-fade': `${branch.color}20` } as React.CSSProperties}>
                <TravelDot color={branch.color} delay={index * 0.4} vertical={true} />
              </div>

              <span className="mono" style={{ fontSize: '0.55rem', color: `${branch.color}80`, letterSpacing: '0.08em', whiteSpace: 'nowrap', marginTop: '2px' }}>
                {branch.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

// ----------------------------------------------------------------------------
// HSpreadConnector Component (Optimized)
// ----------------------------------------------------------------------------

interface HSpreadConnectorProps {
  count: number;
  color: string;
  itemWidth: number;
}

const HSpreadConnector = memo(function HSpreadConnector({ count, color, itemWidth }: HSpreadConnectorProps) {
  const totalWidth = useMemo(() => count * itemWidth + (count - 1) * 16, [count, itemWidth]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: totalWidth, maxWidth: '100%' }}>
      <VConnector color={`${color}70`} height={24} dotDelay={0.3} />

      <div style={{ position: 'relative', width: '100%', height: '2px' }}>
        <div className="split-connector-horizontal" style={{ '--color': `${color}35` } as React.CSSProperties} />

        <TravelDot color={color} delay={0.5} duration={2.8} vertical={false} />

        {Array.from({ length: count }).map((_, index) => {
          const position = ((index * (itemWidth + 16) + itemWidth / 2) / totalWidth) * 100;

          return (
            <div
              key={index}
              className="split-connector-junction"
              style={{
                left: `${position}%`,
                '--color': color,
                '--color-glow': `${color}50`,
                background: color
              } as React.CSSProperties}
            />
          );
        })}
      </div>
    </div>
  );
});

// ============================================================================
// Main Component
// ============================================================================

export default function LandingPage() {
  const pathname = usePathname();

  return (
    <main className="landing-root">
      {/* Background Effects */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, }}>
        <DarkVeil
          hueShift={200}
          noiseIntensity={0.03}
          scanlineIntensity={0.06}
          scanlineFrequency={1.5}
          speed={0.5}
          warpAmount={0.25}
          resolutionScale={0.75}
        />
      </div>

      <div className="scanlines" />
      <div className="orb orb-cyan" />
      <div className="orb orb-violet" />
      <div className="orb orb-mid" />

      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 0%, transparent 40%, rgba(0,0,0,0.7) 100%)' }} />

      {/* Navigation */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', padding: '24px 16px 0' }}>
        <PillNav
          logo="/meshgate-logo.svg"
          logoAlt="MeshGate"
          items={NAV_ITEMS}
          activeHref={pathname ?? '/'}
          baseColor="rgba(10,10,10,0.6)"
          pillColor="rgba(30,30,30,0.8)"
          hoveredPillTextColor="#00d4ff"
          pillTextColor="#ffffff"
          initialLoadAnimation={true}
        />
      </div>

      {/* Hero Section */}
      <div style={{ position: 'relative', zIndex: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 16px 100px', textAlign: 'center' }}>
        
        {/* Live Badge */}
        <div className="fade-up delay-1" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '8px 18px', borderRadius: '999px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 2px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)' }}>
            <span className="pulse-dot" style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'block', boxShadow: '0 0 8px #22c55e' }} />
            <span className="mono" style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }}>All systems operational</span>
            <span style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.25)' }} />
            <span className="mono" style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#00d4ff', textShadow: '0 0 10px rgba(0,212,255,0.7)' }}>Live</span>
          </div>
        </div>

        <div className="tagline-eyebrow fade-up delay-1" style={{ marginBottom: '20px' }}>Microservice Observability Platform</div>

        <h1 className="fade-up delay-2" style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(1.5rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#fff', maxWidth: '800px', marginBottom: '8px' }}>
          Monitor everything.<br />
          <span className="glow-text">Miss nothing.</span>
        </h1>

        <p className="fade-up delay-3" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 400, fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'rgba(255,255,255,0.45)', maxWidth: '520px', lineHeight: 1.7, marginTop: '20px' }}>
          MeshGate unifies your Spring Boot services, RabbitMQ queues, and user activity into a single, razor-sharp real-time dashboard — so your team ships faster and sleeps better.
        </p>

        {/* CTA Buttons */}
        <div className="fade-up delay-4" style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '40px' }}>
          <Link href="/dashboard" className="btn-primary">
            Open Dashboard
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
            </svg>
          </Link>

          <Link href="/dashboard/services" className="btn-secondary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
              <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
            </svg>
            View Services
          </Link>
        </div>

        {/* Architecture Diagram */}
        <div className="fade-up delay-5" style={{ width: '100%', maxWidth: '1100px', marginTop: '72px' }}>
          <div className="glass-bright" style={{ position: 'relative', overflow: 'hidden' }}>
            <div className="corner-accent corner-tl" /><div className="corner-accent corner-tr" />
            <div className="corner-accent corner-bl" /><div className="corner-accent corner-br" />

            {/* Top glow line */}
            <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '70%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)' }} />

            {/* Title bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '14px 24px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', display: 'block' }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b', display: 'block' }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e', display: 'block' }} />
              <span className="mono" style={{ marginLeft: '14px', fontSize: '0.72rem', color: '#404040', letterSpacing: '0.06em' }}>meshgate — architecture overview</span>
              
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 6px #22c55e', animation: 'pulse-dot 2s ease-in-out infinite' }} />
                <span className="mono" style={{ fontSize: '0.62rem', color: '#22c55e', letterSpacing: '0.1em' }}>LIVE</span>
              </div>
            </div>

            {/* Diagram body */}
            <div className="diagram-grid" style={{ padding: '48px 40px 56px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Row 0: Client */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round">
                    <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
                  </svg>
                  <span className="mono" style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.05em' }}>Client · Browser / Mobile</span>
                </div>
              </div>

              <VConnector color="rgba(245,158,11,0.6)" height={36} dotDelay={0} />

              {/* Row 1: Nginx */}
              <DiagramNode label="Nginx" port=":80  /  :443" color="#f59e0b" highlight />

              <SplitConnector
                color="#f59e0b"
                branches={[
                  { color: '#7c3aed', label: '/rabbitmq/', width: 140 },
                  { color: '#00d4ff', label: '/api/v1/**', width: 160 },
                  { color: '#22c55e', label: '/eureka/', width: 140 },
                ]}
              />

              {/* Row 2: RabbitMQ | API Gateway | Eureka */}
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start' }}>
                <DiagramNode label="RabbitMQ" port=":15672" color="#7c3aed" />
                <div className="node-pulse" style={{ borderRadius: '12px' }}>
                  <DiagramNode label="API Gateway" port=":8080" color="#00d4ff" highlight />
                </div>
                <DiagramNode label="Eureka" port=":8761" color="#22c55e" />
              </div>

              {/* API Gateway → microservices spread */}
              <div style={{ width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <HSpreadConnector count={4} color="#00d4ff" itemWidth={120} />
              </div>

              {/* Row 3: Microservices */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {MICROSERVICES.map(({ label, port, color }) => (
                  <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <DiagramNode label={label} port={port} color={color} small />
                  </div>
                ))}
              </div>

              {/* Microservices → DB layer connector */}
              <div style={{ width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '4px' }}>
                <HSpreadConnector count={3} color="rgba(148,163,184,0.5)" itemWidth={130} />
              </div>

              {/* Row 4: Data layer */}
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {DATA_LAYER.map(({ label, port, color }) => (
                  <DiagramNode key={label} label={label} port={port} color={color} small />
                ))}
              </div>

              {/* Legend */}
              <div style={{ marginTop: '40px', padding: '14px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.3)', display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                {LEGEND_ITEMS.map(({ color, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}`, flexShrink: 0 }} />
                    <span className="mono" style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.08em' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="fade-up delay-6" style={{ marginTop: '40px', width: '100%', maxWidth: '860px' }}>
          <div className="glass" style={{ borderRadius: '16px', display: 'flex', flexWrap: 'wrap', overflow: 'hidden' }}>
            {STATS.map(({ label, value }) => (
              <div key={label} className="stat-item" style={{ flex: '1 1 160px' }}>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Gradient */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '120px', pointerEvents: 'none', background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.6))' }} />
      </div>
    </main>
  );
}