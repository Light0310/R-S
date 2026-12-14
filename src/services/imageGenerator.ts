function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

type CoverTheme = {
  label: string;
  accent: string;
  accentSoft: string;
  bgGlow: string;
  badgeText: string;
};

function pickCoverTheme(title: string, tags: string[] = []): CoverTheme {
  const haystack = `${title} ${tags.join(' ')}`.toLowerCase();

  if (/(sport|league|football|ufc|match|champions|premier|f1|dazn|bein)/.test(haystack)) {
    return {
      label: 'LIVE SPORTS 4K',
      accent: '#FF1E27',
      accentSoft: 'rgba(255, 30, 39, 0.16)',
      bgGlow: '#8b0000',
      badgeText: '60 FPS HDR BROADCAST',
    };
  }

  if (/(buffer|freeze|lag|fix|throttl|dns|speed|troubleshoot)/.test(haystack)) {
    return {
      label: 'ANTI-FREEZE 9.0',
      accent: '#10b981',
      accentSoft: 'rgba(16, 185, 129, 0.16)',
      bgGlow: '#064e3b',
      badgeText: 'NETWORK OPTIMIZATION',
    };
  }

  if (/(firestick|tivimate|samsung|lg|apple|smart tv|android|ibo|smarters|player|setup|install)/.test(haystack)) {
    return {
      label: 'DEVICE SETUP GUIDE',
      accent: '#f59e0b',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      bgGlow: '#78350f',
      badgeText: 'STEP-BY-STEP 2026',
    };
  }

  return {
    label: 'EDITORIAL GUIDE',
    accent: '#FF1E27',
    accentSoft: 'rgba(255, 30, 39, 0.16)',
    bgGlow: '#7f1d1d',
    badgeText: 'REDSTREAM 4K EDITION',
  };
}

function splitHeadlineLines(title: string): [string, string, string] {
  const words = title
    .replace(/[:|—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  if (words.length <= 2) {
    return [words.join(' '), '', ''];
  }
  if (words.length <= 5) {
    return [words.slice(0, 2).join(' '), words.slice(2).join(' '), ''];
  }
  return [
    words.slice(0, 3).join(' '),
    words.slice(3, 6).join(' '),
    words.slice(6, 9).join(' ') + (words.length > 9 ? '...' : ''),
  ];
}

export function generateSvgThumbnail(
  title: string,
  description: string = '',
  tags: string[] = []
): string {
  const theme = pickCoverTheme(title, tags);
  const [line1, line2, line3] = splitHeadlineLines(title);
  const cleanDesc = description.trim() || 'Ultra HD 4K streaming guide, optimization tips, and setup walkthrough.';
  const truncatedDesc = cleanDesc.length > 74 ? `${cleanDesc.slice(0, 71)}...` : cleanDesc;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070709"/>
      <stop offset="55%" stop-color="#0d0d12"/>
      <stop offset="100%" stop-color="#050507"/>
    </linearGradient>
    <radialGradient id="ambientGlow" cx="78%" cy="32%" r="55%">
      <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.28"/>
      <stop offset="60%" stop-color="${theme.bgGlow}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cardGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b1b22"/>
      <stop offset="100%" stop-color="#0e0e13"/>
    </linearGradient>
    <pattern id="subtleGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="1280" height="720" fill="url(#bgGrad)"/>
  <rect width="1280" height="720" fill="url(#subtleGrid)"/>
  <rect width="1280" height="720" fill="url(#ambientGlow)"/>

  <!-- Left Editorial Copy -->
  <g transform="translate(84, 120)">
    <!-- Category Pill -->
    <rect x="0" y="0" width="235" height="36" rx="18" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="22" cy="18" r="5" fill="${theme.accent}"/>
    <text x="38" y="23" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="13" letter-spacing="1.4">${escapeXml(theme.label)}</text>

    <!-- Title Lines -->
    <text x="0" y="106" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="52" letter-spacing="-1">${escapeXml(line1)}</text>
    <text x="0" y="172" fill="${theme.accent}" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="54" letter-spacing="-1">${escapeXml(line2)}</text>
    <text x="0" y="238" fill="#e4e4e7" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="48" letter-spacing="-1">${escapeXml(line3)}</text>

    <!-- Divider -->
    <rect x="0" y="276" width="96" height="4" rx="2" fill="${theme.accent}"/>

    <!-- Subtitle -->
    <text x="0" y="324" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="22">${escapeXml(truncatedDesc)}</text>

    <!-- Bottom Brand Signature -->
    <g transform="translate(0, 424)">
      <rect x="0" y="0" width="42" height="42" rx="12" fill="#FF1E27"/>
      <polygon points="16,12 16,30 30,21" fill="#ffffff"/>
      <text x="58" y="20" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20">RedStream™</text>
      <text x="58" y="40" fill="#71717a" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" letter-spacing="1.2">${escapeXml(theme.badgeText)}</text>
    </g>
  </g>

  <!-- Right Apple TV+ / Cinema Grid Artwork Card -->
  <g transform="translate(808, 108)">
    <rect x="0" y="0" width="388" height="504" rx="28" fill="url(#cardGlass)" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>
    <!-- Simulated 16:9 Cinema Hero inside Frame -->
    <rect x="24" y="24" width="340" height="200" rx="18" fill="#09090d" stroke="rgba(255,255,255,0.08)"/>
    <circle cx="194" cy="124" r="40" fill="${theme.accent}" fill-opacity="0.22" stroke="${theme.accent}" stroke-width="2"/>
    <polygon points="184,106 184,142 214,124" fill="#ffffff"/>
    <rect x="40" y="40" width="76" height="24" rx="6" fill="rgba(0,0,0,0.65)" stroke="rgba(255,255,255,0.15)"/>
    <text x="78" y="56" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="800" font-size="11" text-anchor="middle">4K 60FPS</text>

    <!-- 3 Mini Poster Tiles Row -->
    <rect x="24" y="244" width="102" height="142" rx="14" fill="#14141b" stroke="rgba(255,255,255,0.08)"/>
    <rect x="143" y="244" width="102" height="142" rx="14" fill="#181822" stroke="${theme.accent}" stroke-opacity="0.45"/>
    <rect x="262" y="244" width="102" height="142" rx="14" fill="#14141b" stroke="rgba(255,255,255,0.08)"/>
    <rect x="38" y="346" width="60" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>
    <rect x="157" y="346" width="64" height="8" rx="4" fill="${theme.accent}"/>
    <rect x="276" y="346" width="54" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>

    <!-- Status Bar at bottom -->
    <rect x="24" y="408" width="340" height="72" rx="16" fill="#0b0b10" stroke="rgba(255,255,255,0.08)"/>
    <circle cx="52" cy="444" r="6" fill="#10b981"/>
    <text x="72" y="439" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="700" font-size="15">Anti-Freeze 9.0 Node</text>
    <text x="72" y="460" fill="#71717a" font-family="system-ui, sans-serif" font-weight="500" font-size="13">99.9% Uptime • Instant Activation</text>
  </g>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
