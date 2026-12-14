export interface BroadcasterChannel {
  name: string;
  country: string;
  resolution: '4K UHD' | 'FHD 60FPS' | 'HD';
  audioLanguages: string[];
}

export interface MatchEvent {
  id: string;
  slug: string;
  title: string;
  sport: 'Football' | 'MMA' | 'Formula 1' | 'Boxing';
  competition: string;
  competitionBadge: string;
  teamA: {
    name: string;
    shortName: string;
    badgeText: string;
    country: string;
    color: string;
  };
  teamB: {
    name: string;
    shortName: string;
    badgeText: string;
    country: string;
    color: string;
  };
  kickoffTime: string; // ISO String or scheduled time representation
  kickoffDisplay: string;
  venue: string;
  city: string;
  headline: string;
  subheadline: string;
  metaTitle: string;
  metaDesc: string;
  broadcasters: BroadcasterChannel[];
  commentaryLanguages: string[];
  serverSpeed: string;
  bitrate: string;
  faqs: { question: string; answer: string }[];
}

export const LIVE_MATCHES: MatchEvent[] = [
  {
    id: 'el-clasico-real-madrid-vs-barcelona',
    slug: 'el-clasico-real-madrid-vs-barcelona',
    title: 'Real Madrid vs FC Barcelona — El Clásico Live Stream',
    sport: 'Football',
    competition: 'La Liga EA Sports',
    competitionBadge: '🇪🇸 La Liga',
    teamA: {
      name: 'Real Madrid',
      shortName: 'RMA',
      badgeText: '👑 RMA',
      country: 'Spain',
      color: '#FFFFFF'
    },
    teamB: {
      name: 'FC Barcelona',
      shortName: 'FCB',
      badgeText: '🔵🔴 BAR',
      country: 'Spain',
      color: '#A50044'
    },
    kickoffTime: '2026-10-25T20:00:00Z',
    kickoffDisplay: '21:00 CET / 20:00 GMT / 22:00 MECCA',
    venue: 'Santiago Bernabéu Stadium',
    city: 'Madrid, Spain',
    headline: 'Watch Real Madrid vs FC Barcelona Live Stream 4K UHD — El Clásico IPTV Without Buffering',
    subheadline: 'Stream El Clásico live in native 4K 60 FPS with zero lag. Dedicated low-latency satellite feeds on beIN Sports 1 4K, Canal+ Foot, DAZN 1 LaLiga, and Movistar+ with Arabic, French, English, and Spanish commentary.',
    metaTitle: 'Real Madrid vs Barcelona Live 4K Stream (El Clásico) — Anti-Freeze IPTV',
    metaDesc: 'Watch Real Madrid vs Barcelona live stream in Ultra HD 4K 60FPS. Zero buffering, no lag IPTV pass. beIN Sports 4K, Canal+, DAZN. Instant WhatsApp trial setup.',
    broadcasters: [
      { name: 'beIN Sports 1 4K HDR', country: 'MENA / Global', resolution: '4K UHD', audioLanguages: ['Arabic (Issam Chaouali)', 'English'] },
      { name: 'Canal+ Foot UHD', country: 'France', resolution: '4K UHD', audioLanguages: ['French'] },
      { name: 'DAZN 1 LaLiga 60FPS', country: 'Spain', resolution: 'FHD 60FPS', audioLanguages: ['Spanish'] },
      { name: 'Movistar LaLiga UHD', country: 'Spain', resolution: '4K UHD', audioLanguages: ['Spanish'] },
      { name: 'TNT Sports 1 Ultimate', country: 'UK', resolution: '4K UHD', audioLanguages: ['English'] }
    ],
    commentaryLanguages: ['Arabic', 'French', 'English', 'Spanish'],
    serverSpeed: '10 Gbps Anti-Overload CDN',
    bitrate: '18.5 Mbps Direct Satellite Stream',
    faqs: [
      {
        question: 'Will the Real Madrid vs Barcelona stream freeze or buffer during peak time?',
        answer: 'No. RedStream uses intelligent load-balanced CDN servers hosted in Frankfurt, Paris, and London with anti-freeze 9.3 technology. Even with 100,000+ concurrent viewers, the stream runs at solid 60 FPS without frame drops.'
      },
      {
        question: 'How fast can I get access to watch El Clásico tonight?',
        answer: 'Setup takes under 2 minutes. Click our WhatsApp button, choose your device (Smart TV, Firestick, TiviMate, or Phone), and our team will activate your instant line before kickoff.'
      },
      {
        question: 'Which commentators are available for this match?',
        answer: 'You have multiple audio tracks and channels: Arabic commentary (Issam Chaouali / Hafid Derradji on beIN Sports), French commentary (Canal+ Sport), English (TNT Sports / Sky), and Spanish (Movistar / DAZN).'
      }
    ]
  },
  {
    id: 'psg-vs-marseille-le-classique',
    slug: 'psg-vs-marseille-le-classique',
    title: 'Paris Saint-Germain vs Olympique de Marseille — Le Classique Direct',
    sport: 'Football',
    competition: 'Ligue 1 McDonald’s',
    competitionBadge: '🇫🇷 Ligue 1',
    teamA: {
      name: 'Paris Saint-Germain',
      shortName: 'PSG',
      badgeText: '🗼 PSG',
      country: 'France',
      color: '#004170'
    },
    teamB: {
      name: 'Olympique de Marseille',
      shortName: 'OM',
      badgeText: '⚪🔵 OM',
      country: 'France',
      color: '#00A3E0'
    },
    kickoffTime: '2026-10-18T19:45:00Z',
    kickoffDisplay: '20:45 Paris (CET) / 19:45 GMT',
    venue: 'Parc des Princes',
    city: 'Paris, France',
    headline: 'Regarder PSG vs Marseille en Streaming Direct 4K — Le Classique Sans Coupure sur IPTV',
    subheadline: 'Profitez du choc PSG - OM en direct haute définition 4K 60 FPS sans aucun blocage FAI (Orange, SFR, Free, Bouygues). Accès direct sur DAZN 1, beIN Sports 1, et Canal+ avec flux satellite ultra stable.',
    metaTitle: 'Streaming PSG vs Marseille Direct 4K — Le Classique IPTV Sans Coupure',
    metaDesc: 'Regarder PSG vs OM en streaming direct 4K UHD sans freeze. Flux DAZN 1, beIN Sports, Canal+ 60FPS. Test IPTV immédiat sur WhatsApp pour Smart TV et Firestick.',
    broadcasters: [
      { name: 'DAZN 1 Ligue 1 UHD', country: 'France', resolution: '4K UHD', audioLanguages: ['Français'] },
      { name: 'beIN Sports 1 HD / 4K', country: 'MENA / Global', resolution: '4K UHD', audioLanguages: ['Arabe', 'Français'] },
      { name: 'Canal+ Foot', country: 'France', resolution: 'FHD 60FPS', audioLanguages: ['Français'] },
      { name: 'TNT Sports 2', country: 'UK', resolution: 'FHD 60FPS', audioLanguages: ['Anglais'] }
    ],
    commentaryLanguages: ['Français', 'Arabe', 'Anglais'],
    serverSpeed: '10 Gbps Anti-Coupure France',
    bitrate: '17.8 Mbps Flux Direct',
    faqs: [
      {
        question: 'Mon fournisseur internet (Orange, Free, SFR, Bouygues) bloque-t-il le streaming du Classique ?',
        answer: 'Non. RedStream intègre un protocole de chiffrement TLS anti-blocage DNS/FAI qui contourne automatiquement les restrictions des opérateurs français lors des soirées de grands matchs.'
      },
      {
        question: 'Comment installer le flux sur ma Smart TV ou Firestick en 2 minutes ?',
        answer: 'Il suffit de télécharger l’application IPTV Smarters Pro ou TiviMate via notre code Downloader 28907, puis d’entrer vos identifiants Xtream envoyés instantanément sur WhatsApp.'
      }
    ]
  },
  {
    id: 'arsenal-vs-man-city-premier-league',
    slug: 'arsenal-vs-man-city-premier-league',
    title: 'Arsenal vs Manchester City — Premier League Title Clash',
    sport: 'Football',
    competition: 'Premier League',
    competitionBadge: '🇬🇧 Premier League',
    teamA: {
      name: 'Arsenal FC',
      shortName: 'ARS',
      badgeText: '🔴 ARS',
      country: 'England',
      color: '#EF0107'
    },
    teamB: {
      name: 'Manchester City',
      shortName: 'MCI',
      badgeText: '🩵 MCI',
      country: 'England',
      color: '#6CABDD'
    },
    kickoffTime: '2026-11-01T16:30:00Z',
    kickoffDisplay: '16:30 UK (GMT) / 17:30 CET / 12:30 EST',
    venue: 'Emirates Stadium',
    city: 'London, United Kingdom',
    headline: 'Watch Arsenal vs Manchester City Live Stream 4K — Premier League 60FPS IPTV',
    subheadline: 'Experience the Premier League heavyweight title showdown in pristine 4K 60FPS with crystal-clear crowd audio on Sky Sports Main Event UHD, TNT Sports Ultimate, and beIN Sports English 4K.',
    metaTitle: 'Arsenal vs Manchester City Live Stream 4K — Premier League IPTV Pass',
    metaDesc: 'Stream Arsenal vs Man City live in 4K UHD 60FPS without lag. Sky Sports Main Event, TNT Sports, beIN Sports. Zero ISP throttling with fast WhatsApp trial pass.',
    broadcasters: [
      { name: 'Sky Sports Main Event UHD', country: 'UK', resolution: '4K UHD', audioLanguages: ['English (Peter Drury)'] },
      { name: 'Sky Sports Premier League 60FPS', country: 'UK', resolution: 'FHD 60FPS', audioLanguages: ['English'] },
      { name: 'beIN Sports English 1 4K', country: 'Global', resolution: '4K UHD', audioLanguages: ['English', 'Arabic'] },
      { name: 'Canal+ Sport 360', country: 'France', resolution: 'FHD 60FPS', audioLanguages: ['French'] },
      { name: 'Peacock Premium / USA Network', country: 'USA', resolution: 'FHD 60FPS', audioLanguages: ['English'] }
    ],
    commentaryLanguages: ['English', 'Arabic', 'French', 'Spanish'],
    serverSpeed: 'Low Latency UK/EU Cluster',
    bitrate: '19.2 Mbps Direct Master Feed',
    faqs: [
      {
        question: 'Does this stream bypass BT, Sky, and Virgin Media peak throttling?',
        answer: 'Yes. RedStream delivers unthrottled streaming with custom port routing, preventing UK broadband providers from throttling football streams during high-traffic Sunday fixtures.'
      },
      {
        question: 'Can I watch on multiple devices at home?',
        answer: 'Yes, RedStream offers single and multi-device connection passes compatible with Samsung Smart TV, LG webOS, Fire TV Stick 4K Max, Apple TV, and MAG boxes.'
      }
    ]
  },
  {
    id: 'champions-league-live-streaming-4k',
    slug: 'champions-league-live-streaming-4k',
    title: 'UEFA Champions League Live Streams — Knockout Stage & Final 4K',
    sport: 'Football',
    competition: 'UEFA Champions League',
    competitionBadge: '⭐ Champions League',
    teamA: {
      name: 'European Champions',
      shortName: 'UCL',
      badgeText: '⭐ CHAMPIONS',
      country: 'Europe',
      color: '#001438'
    },
    teamB: {
      name: 'Elite Contenders',
      shortName: 'LEAGUE',
      badgeText: '🏆 TROPHY',
      country: 'Europe',
      color: '#D4AF37'
    },
    kickoffTime: '2026-11-04T20:00:00Z',
    kickoffDisplay: 'Every Tuesday & Wednesday • 21:00 CET / 20:00 GMT',
    venue: 'Allianz Arena / Wembley / Bernabéu',
    city: 'Top European Stadiums',
    headline: 'Watch UEFA Champions League Live Stream 4K UHD — All Matches Live & Multi-View IPTV',
    subheadline: 'Never miss a single goal. Watch all Champions League knockout fixtures simultaneously in 4K UHD 60FPS with multiplex feeds on Canal+, TNT Sports, beIN Sports, and Paramount+ without blackouts.',
    metaTitle: 'UEFA Champions League Live Stream 4K IPTV — All Matches Zero Buffering',
    metaDesc: 'Stream every Champions League match live in Ultra HD 4K 60FPS. Canal+ Foot, TNT Sports, beIN Sports 4K. Instant pass, no lag, multi-language audio commentary.',
    broadcasters: [
      { name: 'TNT Sports 1-4 Ultimate 4K', country: 'UK', resolution: '4K UHD', audioLanguages: ['English'] },
      { name: 'Canal+ Foot UHD & Multiplex', country: 'France', resolution: '4K UHD', audioLanguages: ['French'] },
      { name: 'beIN Sports 1-3 4K HDR', country: 'MENA', resolution: '4K UHD', audioLanguages: ['Arabic', 'English'] },
      { name: 'DAZN Champions League HD', country: 'Germany / Austria', resolution: 'FHD 60FPS', audioLanguages: ['German'] },
      { name: 'Paramount+ CBS Sports 4K', country: 'USA', resolution: '4K UHD', audioLanguages: ['English'] }
    ],
    commentaryLanguages: ['English', 'French', 'Arabic', 'German', 'Spanish'],
    serverSpeed: 'Multi-Core Enterprise Cluster',
    bitrate: '19.5 Mbps 60 FPS HDR',
    faqs: [
      {
        question: 'Are all Tuesday and Wednesday games available live?',
        answer: 'Yes, every single match is streamed live with dedicated individual channels, plus the live Goal Multiplex feed for real-time goal alerts across all stadiums.'
      },
      {
        question: 'Is catch-up or replay available if I arrive home late?',
        answer: 'Yes, RedStream provides 48-hour catch-up and complete full-match replays in high definition right inside your IPTV app playlist.'
      }
    ]
  },
  {
    id: 'ufc-mega-championship-live-stream',
    slug: 'ufc-mega-championship-live-stream',
    title: 'UFC Championship PPV Main Card Live Stream — 4K Octagon Feed',
    sport: 'MMA',
    competition: 'UFC Main Card PPV',
    competitionBadge: '🥊 UFC PPV',
    teamA: {
      name: 'World Champion',
      shortName: 'CHAMP',
      badgeText: '🥇 TITLE',
      country: 'Global',
      color: '#D4AF37'
    },
    teamB: {
      name: 'Top Contender',
      shortName: 'CHALLENGER',
      badgeText: '🔥 #1 RANK',
      country: 'Global',
      color: '#FF1E27'
    },
    kickoffTime: '2026-11-15T03:00:00Z',
    kickoffDisplay: 'Main Card: 03:00 GMT / 04:00 CET / 10:00 PM ET',
    venue: 'T-Mobile Arena',
    city: 'Las Vegas, Nevada, USA',
    headline: 'Watch UFC PPV Main Card Live Stream 4K — Zero PPV Extra Fees on RedStream',
    subheadline: 'Watch the entire UFC Early Prelims, Prelims, and Title Main Card in crisp 60FPS without paying $79.99 per event. Broadcast live on TNT Sports Box Office, RMC Sport 2, and ESPN+ PPV feeds.',
    metaTitle: 'Watch UFC Live Stream 4K UHD — PPV Main Card IPTV (No Extra Fees)',
    metaDesc: 'Stream full UFC PPV fight card live in 4K 60 FPS without buffering. TNT Sports Box Office, ESPN+ PPV, RMC Sport. Instant setup on Firestick & Smart TV.',
    broadcasters: [
      { name: 'TNT Sports Box Office UHD', country: 'UK', resolution: '4K UHD', audioLanguages: ['English (Joe Rogan & Daniel Cormier)'] },
      { name: 'ESPN+ PPV HD 60FPS', country: 'USA', resolution: 'FHD 60FPS', audioLanguages: ['English'] },
      { name: 'RMC Sport 2 Live', country: 'France', resolution: 'FHD 60FPS', audioLanguages: ['French'] },
      { name: 'beIN Sports Boxing / MMA', country: 'Global', resolution: 'FHD 60FPS', audioLanguages: ['Arabic', 'English'] }
    ],
    commentaryLanguages: ['English', 'French', 'Spanish', 'Arabic'],
    serverSpeed: 'High Throughput CDN Nodes',
    bitrate: '18.0 Mbps 60 FPS',
    faqs: [
      {
        question: 'Do I have to pay extra for PPV events like UFC, Tyson, or Joshua fights?',
        answer: 'No! All UFC Numbered PPV main cards and championship boxing bouts are 100% included with your RedStream subscription at no additional charge.'
      },
      {
        question: 'Will the fight buffer during the 5th round or main event?',
        answer: 'Never. Our private streaming network allocates 3x redundancy for live fight nights so you witness every punch and submission live in real-time.'
      }
    ]
  },
  {
    id: 'liverpool-vs-chelsea-stream',
    slug: 'liverpool-vs-chelsea-stream',
    title: 'Liverpool FC vs Chelsea FC — Super Sunday 4K Live Stream',
    sport: 'Football',
    competition: 'Premier League',
    competitionBadge: '🇬🇧 Premier League',
    teamA: {
      name: 'Liverpool FC',
      shortName: 'LIV',
      badgeText: '🔴 LIV',
      country: 'England',
      color: '#C8102E'
    },
    teamB: {
      name: 'Chelsea FC',
      shortName: 'CHE',
      badgeText: '🔵 CHE',
      country: 'England',
      color: '#034694'
    },
    kickoffTime: '2026-11-22T16:30:00Z',
    kickoffDisplay: '16:30 GMT / 17:30 CET',
    venue: 'Anfield Stadium',
    city: 'Liverpool, United Kingdom',
    headline: 'Watch Liverpool vs Chelsea Live Stream 4K — Anfield Super Sunday IPTV',
    subheadline: 'Stream Liverpool against Chelsea live in Ultra HD 4K 60FPS with authentic Anfield atmosphere. Available on Sky Sports UHD, Canal+ Sport, and beIN Sports with instant access before kickoff.',
    metaTitle: 'Liverpool vs Chelsea Live Stream 4K UHD — Premier League IPTV Stream',
    metaDesc: 'Watch Liverpool vs Chelsea live stream in 4K 60FPS. Zero freezing, dedicated UK servers. Sky Sports Main Event, beIN Sports. Instant WhatsApp trial test.',
    broadcasters: [
      { name: 'Sky Sports Main Event UHD', country: 'UK', resolution: '4K UHD', audioLanguages: ['English'] },
      { name: 'beIN Sports 1 4K HDR', country: 'MENA', resolution: '4K UHD', audioLanguages: ['Arabic', 'English'] },
      { name: 'Canal+ Premier League', country: 'France', resolution: 'FHD 60FPS', audioLanguages: ['French'] },
      { name: 'DAZN Premier League', country: 'Spain', resolution: 'FHD 60FPS', audioLanguages: ['Spanish'] }
    ],
    commentaryLanguages: ['English', 'Arabic', 'French', 'Spanish'],
    serverSpeed: 'Fast UK CDN Cluster',
    bitrate: '18.5 Mbps',
    faqs: [
      {
        question: 'Can I watch Anfield crowd noise without commentary?',
        answer: 'Yes, select channel streams provide alternative stadium-only audio tracks for pure immersion.'
      }
    ]
  }
];

export const MATCHES_MAP: Record<string, MatchEvent> = LIVE_MATCHES.reduce((acc, match) => {
  acc[match.slug] = match;
  return acc;
}, {} as Record<string, MatchEvent>);
