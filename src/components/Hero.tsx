import {
  ArrowRightOutlined,
  BranchesOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { Button, Space, Tag, Typography } from 'antd';
import { useReleases } from '@/hooks/useReleases';
import { PLATFORM_META, detectOS, getPortixPlatforms } from './portixPlatforms';

const { Title, Paragraph } = Typography;

export default function Hero() {
  const { latestStable, version, loading } = useReleases();
  const os = detectOS();
  const platform = os
    ? getPortixPlatforms(version, latestStable ?? undefined)[PLATFORM_META.findIndex((m) => m.id === os)]
    : null;

  return (
    <section
      id="top"
      style={{
        position: 'relative',
        overflow: 'hidden',
        paddingTop: 128,
        paddingBottom: 80,
      }}
    >
      {/* Background */}
      <div className="grid-bg radial-fade" style={{ position: 'absolute', inset: 0 }} aria-hidden />
      <div
        style={{
          position: 'absolute',
          top: -96,
          left: '25%',
          width: 288,
          height: 288,
          borderRadius: '50%',
          background: 'rgba(16,185,129,0.18)',
          filter: 'blur(120px)',
        }}
        aria-hidden
      />
      <div
        style={{
          position: 'absolute',
          top: 80,
          right: '25%',
          width: 288,
          height: 288,
          borderRadius: '50%',
          background: 'rgba(6,182,212,0.12)',
          filter: 'blur(120px)',
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">

          {/* Left: copy */}
          <div className="animate-fade-up">
            <Tag
              style={{
                marginBottom: 20,
                padding: '4px 14px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                color: '#cbd5e1',
                fontSize: 12,
              }}
            >
              Native Rust · Flutter Desktop
            </Tag>

            <Title
              level={1}
              style={{
                color: '#fff',
                fontSize: 'clamp(2rem, 4.5vw, 3.25rem)',
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                margin: 0,
                fontWeight: 700,
              }}
            >
              SSH client built with Rust,{' '}
              <span className="text-gradient">powered by Flutter.</span>
            </Title>

            <Paragraph
              style={{
                marginTop: 20,
                fontSize: 16,
                lineHeight: 1.7,
                color: '#94a3b8',
                marginBottom: 0,
              }}
            >
              Multi-tab terminals, split workspaces, and built-in SFTP — all in one native app.
            </Paragraph>

            <Space size="middle" wrap style={{ marginTop: 28 }}>
              <Button
                type="primary"
                size="large"
                href={platform?.primary.href ?? '#download'}
                loading={loading && !!platform}
                icon={platform?.icon ?? <DownloadOutlined />}
                style={{ fontWeight: 600, height: 48, paddingInline: 24, boxShadow: '0 0 40px -8px rgba(16,185,129,0.4)' }}
              >
                {platform ? `Download for ${platform.name}` : 'Download'}
              </Button>
              <Button
                size="large"
                href="#getting-started"
                icon={<ArrowRightOutlined />}
                iconPosition="end"
                style={{
                  height: 48,
                  paddingInline: 24,
                  borderColor: 'rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#fff',
                  fontWeight: 600,
                }}
              >
                Get Started
              </Button>
            </Space>

            <Paragraph style={{ marginTop: 12, marginBottom: 0, fontSize: 13, color: '#64748b' }}>
              {platform && !loading && `${version} · `}
              <a href="#download" style={{ color: '#34d399' }}>
                Other platforms & releases
              </a>
            </Paragraph>

            <Space size="large" style={{ marginTop: 32 }} split={<span style={{ color: '#475569' }}>·</span>}>
              <span style={{ color: '#64748b', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <CodeOutlined /> Multi-tab
              </span>
              <span style={{ color: '#64748b', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <BranchesOutlined /> Split view
              </span>
              <span style={{ color: '#64748b', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <DatabaseOutlined /> Rust engine
              </span>
            </Space>
          </div>

          {/* Right: terminal image */}
          <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
            <div
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 40px 80px -16px rgba(0,0,0,0.8), 0 0 120px -24px rgba(16,185,129,0.12)',
              }}
            >
              <img
                src="/ssh/ssh.png"
                alt="Portix SSH Terminal"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
