import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import React from 'react';

import colorTokens from '../tokens/color.json';
import spacingTokens from '../tokens/spacing.json';
import typographyTokens from '../tokens/typography.json';
import radiusTokens from '../tokens/radius.json';
import shadowTokens from '../tokens/shadow.json';

// ─── Helpers ───────────────────────────────────────────────────────────────────

type TokenLeaf = { $value: string | number; $type: string };
type TokenTree = { [key: string]: TokenTree | TokenLeaf };

function isLeaf(node: unknown): node is TokenLeaf {
  return typeof node === 'object' && node !== null && '$value' in node;
}

function flattenTokens(
  tree: TokenTree,
  prefix = ''
): Array<{ name: string; value: string; type: string }> {
  return Object.entries(tree).flatMap(([key, node]) => {
    const fullKey = prefix ? `${prefix}-${key}` : key;
    if (isLeaf(node)) {
      return [{ name: `--${fullKey}`, value: String(node.$value), type: node.$type }];
    }
    return flattenTokens(node as TokenTree, fullKey);
  });
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: {
    padding: '2rem',
    background: '#fff',
    minHeight: '100vh',
    color: '#111827',
    fontFamily: 'Arial, Helvetica, sans-serif',
    maxWidth: '960px',
  } as React.CSSProperties,
  heading: {
    fontSize: '2rem',
    fontWeight: 700,
    marginBottom: '0.25rem',
  } as React.CSSProperties,
  subtitle: {
    color: '#6b7280',
    marginBottom: '3rem',
    fontSize: '0.9rem',
  } as React.CSSProperties,
  sectionTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    marginBottom: '1rem',
    paddingBottom: '0.4rem',
    borderBottom: '1px solid #e5e7eb',
  } as React.CSSProperties,
  section: { marginBottom: '3rem' } as React.CSSProperties,
  grid: { display: 'flex', flexWrap: 'wrap' as const, gap: '0.75rem' },
  tokenName: {
    fontSize: '0.65rem',
    fontFamily: 'monospace',
    color: '#374151',
    wordBreak: 'break-all' as const,
  } as React.CSSProperties,
  tokenValue: {
    fontSize: '0.65rem',
    fontFamily: 'monospace',
    color: '#6b7280',
  } as React.CSSProperties,
};

// ─── Sub-components ────────────────────────────────────────────────────────────

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section style={s.section}>
    <h2 style={s.sectionTitle}>{title}</h2>
    {children}
  </section>
);

const ColorSwatch: React.FC<{ name: string; value: string }> = ({ name, value }) => (
  <div style={{ width: '7rem' }}>
    <div
      style={{
        width: '100%',
        height: '3rem',
        borderRadius: '6px',
        backgroundColor: value,
        border: '1px solid #e5e7eb',
        marginBottom: '0.35rem',
      }}
    />
    <p style={s.tokenName}>{name}</p>
    <p style={s.tokenValue}>{value}</p>
  </div>
);

// ─── Main component ────────────────────────────────────────────────────────────

const DesignTokensPage: React.FC = () => {
  const colors = flattenTokens(colorTokens as unknown as TokenTree);
  const spaces = flattenTokens(spacingTokens as unknown as TokenTree);
  const fontSizes = flattenTokens((typographyTokens as unknown as TokenTree).font as TokenTree, 'font').filter(t => t.type === 'dimension');
  const fontWeights = flattenTokens((typographyTokens as unknown as TokenTree).font as TokenTree, 'font').filter(t => t.type === 'fontWeight');
  const radii = flattenTokens(radiusTokens as unknown as TokenTree);
  const shadows = flattenTokens(shadowTokens as unknown as TokenTree);

  // Group colors by palette
  const colorGroups: Record<string, typeof colors> = {};
  for (const token of colors) {
    const palette = token.name.split('-')[2]; // e.g. "brand" from "--color-brand-500"
    colorGroups[palette] = colorGroups[palette] ?? [];
    colorGroups[palette].push(token);
  }

  return (
    <div style={s.page}>
      <h1 style={s.heading}>Design Tokens</h1>
      <p style={s.subtitle}>
        Source: <code>tokens/*.json</code> &mdash; compiled to CSS via Style Dictionary.
        Import in Figma with the <strong>Tokens Studio</strong> plugin.
      </p>

      {/* Colors */}
      {Object.entries(colorGroups).map(([palette, tokens]) => (
        <Section key={palette} title={`Color / ${palette.charAt(0).toUpperCase() + palette.slice(1)}`}>
          <div style={s.grid}>
            {tokens.map(t => <ColorSwatch key={t.name} name={t.name} value={t.value} />)}
          </div>
        </Section>
      ))}

      {/* Spacing */}
      <Section title="Spacing">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {spaces.map(t => (
            <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ ...s.tokenName, width: '8rem', flexShrink: 0 }}>{t.name}</span>
              <span style={{ ...s.tokenValue, width: '3rem', flexShrink: 0 }}>{t.value}</span>
              <div style={{ height: '10px', width: t.value, background: '#3b82f6', borderRadius: '2px', minWidth: '2px' }} />
            </div>
          ))}
        </div>
      </Section>

      {/* Font Size */}
      <Section title="Typography / Font Size">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {fontSizes.map(t => (
            <div key={t.name} style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
              <span style={{ ...s.tokenName, width: '10rem', flexShrink: 0 }}>{t.name}</span>
              <span style={{ ...s.tokenValue, width: '3rem', flexShrink: 0 }}>{t.value}</span>
              <span style={{ fontSize: t.value }}>The quick brown fox</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Font Weight */}
      <Section title="Typography / Font Weight">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          {fontWeights.map(t => (
            <div key={t.name}>
              <span style={{ fontSize: '1.25rem', fontWeight: Number(t.value) }}>Aa</span>
              <p style={s.tokenName}>{t.name}</p>
              <p style={s.tokenValue}>{t.value}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Border Radius */}
      <Section title="Border Radius">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-end' }}>
          {radii.map(t => (
            <div key={t.name} style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: '4rem',
                  height: '4rem',
                  background: '#dbeafe',
                  border: '2px solid #3b82f6',
                  borderRadius: t.value,
                  marginBottom: '0.5rem',
                }}
              />
              <p style={s.tokenName}>{t.name}</p>
              <p style={s.tokenValue}>{t.value}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Shadows */}
      <Section title="Shadow">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-end' }}>
          {shadows.map(t => (
            <div key={t.name} style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: '6rem',
                  height: '6rem',
                  background: '#fff',
                  borderRadius: '8px',
                  boxShadow: t.value,
                  border: '1px solid #e5e7eb',
                  marginBottom: '0.75rem',
                }}
              />
              <p style={s.tokenName}>{t.name}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

// ─── Storybook meta ────────────────────────────────────────────────────────────

const meta: Meta = {
  title: 'Design Tokens/Overview',
  component: DesignTokensPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Visual reference for all design tokens. Source files are in `tokens/*.json` (W3C DTCG format). Import them into Figma using the **Tokens Studio** plugin.',
      },
    },
  },
};

export default meta;

export const Overview: StoryObj = {
  render: () => <DesignTokensPage />,
};
