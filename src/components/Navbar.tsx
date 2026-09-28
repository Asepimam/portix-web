import { useEffect, useState, useRef } from 'react';
import { Layout, Button, Typography, Space, Drawer, Tag } from 'antd';
import { MenuOutlined, CloseOutlined, DownOutlined, TagOutlined, ExperimentOutlined, DownloadOutlined } from '@ant-design/icons';
import { useReleases } from '@/hooks/useReleases';

const { Header } = Layout;
const { Text } = Typography;

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Getting Started', href: '#getting-started' },
];

function DownloadDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { releases, loading } = useReleases('chimeramutate/portix');

  const stableReleases = releases.filter((r) => !r.prerelease).slice(0, 4);
  const betaReleases = releases.filter((r) => r.prerelease).slice(0, 3);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '8px 14px',
          color: open ? '#fff' : '#94a3b8',
          fontSize: 14,
          fontWeight: 500,
          borderRadius: 6,
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
        onMouseLeave={(e) => { if (!open) e.currentTarget.style.color = '#94a3b8'; }}
      >
        Download
        <DownOutlined style={{ fontSize: 10, opacity: 0.7 }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 260,
            background: '#0d1117',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 12,
            boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
            overflow: 'hidden',
            zIndex: 100,
          }}
        >
          {/* Stable releases */}
          <div style={{ padding: '10px 12px 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', marginBottom: 2 }}>
              <TagOutlined style={{ color: '#34d399', fontSize: 12 }} />
              <Text style={{ color: '#64748b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Stable
              </Text>
            </div>
            {loading ? (
              <div style={{ padding: '8px 8px', color: '#475569', fontSize: 13 }}>Loading…</div>
            ) : stableReleases.length === 0 ? (
              <div style={{ padding: '8px 8px', color: '#475569', fontSize: 13 }}>No stable releases</div>
            ) : (
              stableReleases.map((r) => (
                <a
                  key={r.id}
                  href={r.html_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 8px',
                    borderRadius: 8,
                    textDecoration: 'none',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Text style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 500 }}>{r.tag_name}</Text>
                  <Tag color="success" style={{ fontSize: 10, borderRadius: 6, margin: 0, lineHeight: '18px' }}>stable</Tag>
                </a>
              ))
            )}
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />

          {/* Beta releases */}
          <div style={{ padding: '6px 12px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', marginBottom: 2 }}>
              <ExperimentOutlined style={{ color: '#818cf8', fontSize: 12 }} />
              <Text style={{ color: '#64748b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Beta
              </Text>
            </div>
            {loading ? (
              <div style={{ padding: '8px 8px', color: '#475569', fontSize: 13 }}>Loading…</div>
            ) : betaReleases.length === 0 ? (
              <div style={{ padding: '8px 8px', color: '#475569', fontSize: 13 }}>No beta releases</div>
            ) : (
              betaReleases.map((r) => (
                <a
                  key={r.id}
                  href={r.html_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 8px',
                    borderRadius: 8,
                    textDecoration: 'none',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Text style={{ color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>{r.tag_name}</Text>
                  <Tag color="processing" style={{ fontSize: 10, borderRadius: 6, margin: 0, lineHeight: '18px' }}>beta</Tag>
                </a>
              ))
            )}
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />

          {/* All releases link */}
          <a
            href="#download"
            onClick={() => setOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              color: '#34d399',
              fontSize: 13,
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(52,211,153,0.05)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <DownloadOutlined style={{ fontSize: 13 }} />
            Download latest release
          </a>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 64,
        background: scrolled ? 'rgba(7, 10, 15, 0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
        transition: 'all 0.3s ease',
        maxWidth: '100%',
      }}
    >
      <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <img
          src="/portix_launcher.png"
          alt="Portix logo"
          style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover' }}
        />
        <Text strong style={{ color: '#fff', fontSize: 18, margin: 0 }}>Portix</Text>
      </a>

      {/* Desktop nav */}
      <Space size="small" className="hidden md:flex" align="center">
        {navLinks.map((l) => (
          <a
            key={l.href}
            href={l.href}
            style={{
              padding: '8px 14px',
              color: '#94a3b8',
              fontSize: 14,
              fontWeight: 500,
              borderRadius: 6,
              textDecoration: 'none',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            {l.label}
          </a>
        ))}
        <DownloadDropdown />
        <Button type="primary" href="#download" style={{ marginLeft: 8, fontWeight: 600 }}>
          Download
        </Button>
      </Space>

      {/* Mobile trigger */}
      <Button
        type="text"
        className="md:hidden"
        icon={open ? <CloseOutlined /> : <MenuOutlined />}
        onClick={() => setOpen(true)}
        style={{ color: '#cbd5e1' }}
      />
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/portix_launcher.png" alt="Portix" style={{ width: 28, height: 28, borderRadius: 6 }} />
            <span>Portix</span>
          </div>
        }
        placement="right"
        onClose={() => setOpen(false)}
        open={open}
        width={260}
        styles={{
          body: { padding: 0 },
          header: { borderBottom: '1px solid rgba(255,255,255,0.06)' },
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', padding: '16px 0' }}>
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{
                padding: '12px 24px',
                color: '#94a3b8',
                fontSize: 15,
                fontWeight: 500,
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
            >
              {l.label}
            </a>
          ))}
          <a
            href="#download"
            onClick={() => setOpen(false)}
            style={{
              padding: '12px 24px',
              color: '#94a3b8',
              fontSize: 15,
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            Download
          </a>
          <div style={{ padding: '16px 24px' }}>
            <Button type="primary" block href="#download" onClick={() => setOpen(false)}>
              Download latest
            </Button>
          </div>
        </div>
      </Drawer>
    </Header>
  );
}
