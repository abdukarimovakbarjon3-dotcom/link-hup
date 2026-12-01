import { describe, expect, it } from 'vitest';
import { SEED_HUB_STATE } from '../../data/seed';
import { sanitizeImportedState } from '../storage';
import { isSafeHref, validateSafeUrl } from '../url';

describe('validateSafeUrl', () => {
  it('allows https, http, mailto, and tel schemes', () => {
    expect(validateSafeUrl('https://azizbek.dev').valid).toBe(true);
    expect(validateSafeUrl('http://localhost:5173/path').valid).toBe(true);
    expect(validateSafeUrl('mailto:hello@azizbek.dev').valid).toBe(true);
    expect(validateSafeUrl('tel:+998901234567').valid).toBe(true);
  });

  it('blocks javascript:, vbscript:, data:text/html and obfuscated schemes', () => {
    const js = validateSafeUrl('javascript:alert(1)');
    expect(js.valid).toBe(false);
    expect(js.error).toContain('bloklandi');

    const obfuscated = validateSafeUrl('  java\tscript:alert(1)');
    expect(obfuscated.valid).toBe(false);

    const vb = validateSafeUrl('vbscript:msgbox(1)');
    expect(vb.valid).toBe(false);

    const htmlData = validateSafeUrl('data:text/html,<script>alert(1)</script>');
    expect(htmlData.valid).toBe(false);
  });

  it('allows safe base64 image data URLs only when allowDataImage is true', () => {
    const sampleImg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA';
    expect(validateSafeUrl(sampleImg, { allowDataImage: false }).valid).toBe(
      false
    );
    expect(validateSafeUrl(sampleImg, { allowDataImage: true }).valid).toBe(
      true
    );
  });

  it('auto-prefixes mailto: when autoMailtoForEmail is enabled', () => {
    const res = validateSafeUrl('hello@azizbek.dev', {
      autoMailtoForEmail: true,
    });
    expect(res.valid).toBe(true);
    expect(res.normalized).toBe('mailto:hello@azizbek.dev');
  });

  it('isSafeHref rejects empty or unsafe URLs', () => {
    expect(isSafeHref('')).toBe(false);
    expect(isSafeHref('javascript:void(0)')).toBe(false);
    expect(isSafeHref('https://example.com')).toBe(true);
  });
});

describe('sanitizeImportedState', () => {
  it('accepts valid state and strips unsafe URLs from links and socials', () => {
    const malicious = {
      ...SEED_HUB_STATE,
      profile: {
        ...SEED_HUB_STATE.profile,
        avatarUrl: 'javascript:alert(1)',
        socials: {
          ...SEED_HUB_STATE.profile.socials,
          telegram: 'javascript:alert(2)',
        },
      },
      links: [
        ...SEED_HUB_STATE.links,
        {
          id: 'bad-1',
          title: 'Malicious Link',
          url: 'javascript:alert(3)',
          icon: 'globe',
          featured: false,
          active: true,
          clicks: 0,
        },
      ],
    };

    const result = sanitizeImportedState(malicious);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.profile.avatarUrl).toBe('');
      expect(result.state.profile.socials.telegram).toBe('');
      expect(
        result.state.links.some((l) => l.id === 'bad-1')
      ).toBe(false);
      expect(result.warnings.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('rejects malformed non-object imports', () => {
    const result = sanitizeImportedState('not-an-object');
    expect(result.ok).toBe(false);
  });
});
