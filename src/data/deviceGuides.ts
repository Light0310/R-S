export interface DeviceGuideConfig {
  slug: string;
  name: string;
  badge: string;
  osName: string;
  recommendedApps: string[];
  downloaderCode?: string;
  headline: string;
  subheadline: string;
  metaTitle: string;
  metaDesc: string;
  specs: Array<{ label: string; value: string }>;
  steps: Array<{ name: string; text: string }>;
  tips: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const DEVICE_GUIDES: Record<string, DeviceGuideConfig> = {
  'firestick-4k-max': {
    slug: 'firestick-4k-max',
    name: 'Amazon Fire TV Stick 4K Max',
    badge: 'Fire OS 8 / Android',
    osName: 'Amazon Fire OS',
    recommendedApps: ['TiviMate', 'IPTV Smarters Pro', 'IBO Player Pro'],
    downloaderCode: '28907 / 250931',
    headline: 'Amazon Firestick 4K Max Streaming Setup & Anti-Buffer Guide (2026)',
    subheadline:
      'Complete engineering walkthrough to configure TiviMate and IPTV Smarters Pro on Fire TV Stick 4K Max using Downloader codes, hardware HEVC decoding, and 50/60Hz Auto Frame Rate matching.',
    metaTitle: 'Firestick 4K Max IPTV Setup Guide (2026) — Downloader Codes & Zero Buffering',
    metaDesc:
      'Step-by-step setup for Fire TV Stick 4K Max with Downloader codes, TiviMate HW decoding, and 60FPS sports optimization. Request a 24h test line on WhatsApp.',
    specs: [
      { label: 'Video Decoders', value: 'AV1, H.265 (HEVC 10-bit), H.264 HW+' },
      { label: 'Recommended DNS', value: '1.1.1.1 (Cloudflare) or 8.8.8.8' },
      { label: 'Recommended Player', value: 'TiviMate Premium or IPTV Smarters Pro' },
      { label: 'Target Bitrate Headroom', value: '25+ Mbps on Wi-Fi 6 / Ethernet' },
    ],
    steps: [
      {
        name: 'Enable Developer Options on Fire OS',
        text: 'Open Settings > My Fire TV > About, click your Fire TV Stick name 7 times, then toggle Install Unknown Apps ON for Downloader.',
      },
      {
        name: 'Install TiviMate or Smarters via Downloader Code',
        text: 'Launch Downloader from the Firestick home screen, enter code 28907 (TiviMate) or 78522 (Smarters Pro), install, and clear the APK file afterward to preserve storage.',
      },
      {
        name: 'Load Xtream Codes & Enable Hardware Decoding',
        text: 'Sign in with your RedStream Server URL, Username, and Password via Xtream Codes API, then set Video Decoder to Hardware (HW) and Audio Decoder to Passthrough.',
      },
      {
        name: 'Activate Auto Frame Rate (AFR) for 60FPS Sports',
        text: 'Enable Frame Rate Matching inside Firestick Display Settings and inside TiviMate Playback Settings so live European 50Hz and US 60Hz feeds lock cleanly with zero judder.',
      },
    ],
    tips: [
      'Avoid powering the Firestick from a TV USB port; use the official wall adapter to prevent thermal CPU throttling.',
      'Connect to a dedicated 5 GHz SSID (channel 36–48) or use a Gigabit Ethernet OTG adapter.',
      'Clear player cache weekly if your Firestick 4K (1st/2nd gen) drops below 1.2 GB free storage.',
    ],
    faqs: [
      {
        question: 'Which app runs fastest on Fire TV Stick 4K Max in 2026?',
        answer:
          'TiviMate gives the fastest EPG scrolling and channel zapping (<1s) with native hardware HEVC decoding on Firestick 4K Max, while IPTV Smarters Pro is ideal if you prefer a built-in VOD layout.',
      },
      {
        question: 'Why does audio go out of sync on 4K channels on Firestick?',
        answer:
          'Set Audio Decoder to Software or enable Dolby Digital Plus Passthrough in Fire OS Sound settings, and confirm Hardware (HW) video decoding is enabled in your player.',
      },
      {
        question: 'Do I need a VPN on Amazon Firestick 4K Max?',
        answer:
          'Most users do not need a third-party VPN because RedStream uses encrypted routing clusters that bypass ISP peak throttling automatically.',
      },
    ],
  },
  'samsung-smart-tv': {
    slug: 'samsung-smart-tv',
    name: 'Samsung Smart TV (Tizen OS)',
    badge: 'Tizen OS Smart TV',
    osName: 'Samsung Tizen OS',
    recommendedApps: ['IBO Player Pro', 'Hot IPTV', 'SmartOne IPTV', 'Vu Player Pro'],
    headline: 'Samsung Smart TV (Tizen OS) Setup & 4K Codec Guide (2026)',
    subheadline:
      'How to install verified Tizen Smart TV apps directly from the Samsung App Store, upload your Xtream/M3U playlist cleanly via MAC portal, and optimize Wi-Fi throughput on QLED/OLED panels.',
    metaTitle: 'Samsung Smart TV IPTV Setup Guide (Tizen OS 2026) — Best Apps & 4K Tuning',
    metaDesc:
      'Official Tizen Smart TV configuration guide for Samsung QLED & OLED TVs. Set up IBO Player Pro or SmartOne in 5 minutes with zero sideloading.',
    specs: [
      { label: 'Operating System', value: 'Samsung Tizen OS (2019–2026 models)' },
      { label: 'Top Native Store Apps', value: 'IBO Player Pro, Hot IPTV, SmartOne' },
      { label: 'Recommended Stream Format', value: 'MPEG-TS or HLS M3U8 (H.265/H.264)' },
      { label: 'Cold Boot Refresh Tip', value: 'Hold Power button 5s to clear Tizen RAM' },
    ],
    steps: [
      {
        name: 'Install a Native Tizen Player from Samsung Apps',
        text: 'Press the Home button, open Samsung Apps, and search for IBO Player Pro or Hot IPTV (available directly in the official Tizen store with zero USB sideloading).',
      },
      {
        name: 'Note Your On-Screen MAC Address & Device Key',
        text: 'Launch the player app to display your unique TV MAC Address and Device Key on screen.',
      },
      {
        name: 'Upload Your RedStream Playlist & EPG',
        text: 'Share the MAC & Device Key with RedStream WhatsApp support (or upload via the player portal), then restart the app to sync all 20,000+ live channels and VOD.',
      },
      {
        name: 'Switch Tizen DNS & Disable Eco Picture Smoothing',
        text: 'Set TV Network DNS manually to 1.1.1.1 and disable Samsung Auto Motion Plus for natural 50/60fps live football motion.',
      },
    ],
    tips: [
      'Samsung TV wired LAN ports top out at 100 Mbps; a strong 5 GHz Wi-Fi signal often delivers lower latency on modern QLED sets.',
      'Hold the Samsung remote Power button for 5 seconds if channel artwork stops loading (performs a true Tizen cold reboot).',
    ],
    faqs: [
      {
        question: 'Can I install TiviMate directly on a Samsung Smart TV?',
        answer:
          'TiviMate is Android/Fire OS only and is not available natively in Samsung Tizen Apps. Use IBO Player Pro or Hot IPTV natively on Tizen, or plug in a Firestick 4K Max if you specifically want TiviMate.',
      },
      {
        question: 'How fast is IBO Player setup on Samsung Tizen?',
        answer:
          'It takes under 3 minutes: install the app from Samsung Apps, send the MAC and Device Key to WhatsApp support, and restart the app.',
      },
      {
        question: 'Does RedStream support 4K HDR on Samsung QLED and OLED models?',
        answer:
          'Yes, native Tizen HEVC decoding supports 4K UHD 60fps feeds seamlessly when paired with RedStream Anti-Freeze 9.0 streams.',
      },
    ],
  },
  'lg-webos-tv': {
    slug: 'lg-webos-tv',
    name: 'LG Smart TV (webOS)',
    badge: 'LG Content Store',
    osName: 'LG webOS',
    recommendedApps: ['IBO Player Pro', 'Hot IPTV', 'Nanomid', 'SmartOne'],
    headline: 'LG webOS Smart TV 4K Streaming Setup & Optimization Guide (2026)',
    subheadline:
      'Step-by-step LG Content Store app installation, LG OLED TruMotion tuning, and DNS optimization for zero-buffer 4K live sports without external boxes.',
    metaTitle: 'LG Smart TV (webOS) IPTV Setup Guide (2026) — Best 4K Apps & Network Tweaks',
    metaDesc:
      'Set up IBO Player Pro or Hot IPTV on LG OLED & NanoCell webOS TVs in minutes. Fix slow EPG loading and configure clean 60FPS sports playback.',
    specs: [
      { label: 'Operating System', value: 'LG webOS 5.0 / webOS 22 / 23 / 24' },
      { label: 'Store Location', value: 'Official LG Content Store (Apps)' },
      { label: 'Hardware Decoding', value: 'α7 / α9 AI Processor Native HEVC' },
      { label: 'Network Tip', value: 'Disable Quick Start+ once weekly for memory purge' },
    ],
    steps: [
      {
        name: 'Install IBO Player Pro or Hot IPTV from LG Content Store',
        text: 'Open Apps (LG Content Store) from the webOS Magic Remote launcher and install IBO Player Pro or Hot IPTV.',
      },
      {
        name: 'Copy Your On-Screen MAC & Device Key',
        text: 'Open the installed app to view your TV MAC Address and activation key.',
      },
      {
        name: 'Link Your RedStream Xtream Playlist',
        text: 'Send the identifiers via WhatsApp support so an engineer loads your channel bouquet and EPG remotely, then reload the playlist inside the app.',
      },
      {
        name: 'Optimize LG DNS & Picture Settings',
        text: 'In LG Network Settings > Wi-Fi > Advanced, set DNS Server to 1.1.1.1 and set Picture > Clarity > TruMotion to User / Off during live football.',
      },
    ],
    tips: [
      'Unplugging your LG TV for 30 seconds clears webOS background app memory if streams ever feel sluggish after months of Quick Start+ standby.',
      'Enable IPv6 Off on LG Network Settings if local European ISP DNS resolution lags.',
    ],
    faqs: [
      {
        question: 'Which app works best on LG OLED webOS TVs?',
        answer:
          'IBO Player Pro and Hot IPTV run smoothly directly on webOS 5 through webOS 24 with rapid zapping and clean subtitle track switching.',
      },
      {
        question: 'Why does LG Quick Start+ sometimes cause buffering after weeks?',
        answer:
          'Quick Start+ keeps apps cached in RAM rather than cold booting. Power-cycling the TV refreshes the network stack and player cache cleanly.',
      },
      {
        question: 'Can I test 4K channels on my LG TV before buying an annual plan?',
        answer:
          'Yes, request a 24-hour test line on WhatsApp and test native 4K sports & VOD on your LG screen immediately.',
      },
    ],
  },
  'apple-tv-4k': {
    slug: 'apple-tv-4k',
    name: 'Apple TV 4K (tvOS)',
    badge: 'tvOS 18 • A15 Bionic',
    osName: 'Apple tvOS',
    recommendedApps: ['iPlayTV', 'UHF App', 'Swiptv', 'IPTV Smarters'],
    headline: 'Apple TV 4K (tvOS) Streaming Setup & Frame-Rate Matching Guide (2026)',
    subheadline:
      'Leverage Apple TV 4K’s A15 Bionic GPU with top native tvOS players (UHF, iPlayTV, Swiptv), Xtream Codes login, and tvOS Match Content Frame Rate tuning.',
    metaTitle: 'Apple TV 4K IPTV Setup Guide (tvOS 2026) — Best Apps & 60FPS Settings',
    metaDesc:
      'Configure UHF, iPlayTV, and Swiptv on Apple TV 4K with Xtream Codes. Enable Match Frame Rate & Gigabit Ethernet for flagship 4K HDR sports.',
    specs: [
      { label: 'Hardware Advantage', value: 'A15 Bionic / Gigabit Ethernet (128GB model)' },
      { label: 'Top tvOS Players', value: 'UHF, iPlayTV, Swiptv, Smarters Lite' },
      { label: 'Login Protocol', value: 'Xtream Codes API (Fastest EPG Sync)' },
      { label: 'Display Setting', value: '4K SDR 50/60Hz + Match Dynamic Range & Frame Rate' },
    ],
    steps: [
      {
        name: 'Download a Native tvOS Player from the App Store',
        text: 'Open the Apple TV App Store and install UHF, iPlayTV, or Swiptv (each supports fast Xtream Codes API playlists and Picture-in-Picture).',
      },
      {
        name: 'Sign In Using Xtream Codes API',
        text: 'Select Add Playlist > Xtream Codes, then paste your RedStream Server URL, Username, and Password delivered via WhatsApp.',
      },
      {
        name: 'Enable Match Dynamic Range & Frame Rate in tvOS',
        text: 'Go to Settings > Video and Audio > Match Content and switch BOTH Match Dynamic Range and Match Frame Rate ON so cinema VOD runs at 24Hz and live sports lock at 50/60Hz.',
      },
      {
        name: 'Verify Hardware Metal / VideoToolbox Decoding',
        text: 'Ensure Apple VideoToolbox hardware decoding is active in your player settings for zero-fan, zero-dropped-frame 4K HDR playback.',
      },
    ],
    tips: [
      'Apple TV 4K 128GB includes a true Gigabit Ethernet port, making it the strongest wired living-room streaming device available.',
      'Sync playlists via iCloud across iPhone, iPad, Mac, and Apple TV when using UHF or Swiptv.',
    ],
    faqs: [
      {
        question: 'What is the best player app on Apple TV 4K right now?',
        answer:
          'UHF and Swiptv offer modern Apple-native UI with iCloud sync and multi-view, while iPlayTV remains a proven classic with super-fast EPG switching.',
      },
      {
        question: 'Should I set Apple TV output to 4K Dolby Vision all the time?',
        answer:
          'Setting Apple TV to 4K SDR with Match Dynamic Range & Match Frame Rate ON gives the cleanest UI colors while automatically switching to HDR/Dolby Vision when playing HDR movies.',
      },
      {
        question: 'Can I test RedStream on my Apple TV and iPhone?',
        answer:
          'Yes, request a 24-hour test line on WhatsApp to verify Xtream Codes performance on your Apple TV 4K.',
      },
    ],
  },
  'nvidia-shield-pro': {
    slug: 'nvidia-shield-pro',
    name: 'Nvidia Shield TV Pro',
    badge: 'Tegra X1+ • 1 Gbps LAN',
    osName: 'Android TV 11 / Google',
    recommendedApps: ['TiviMate Premium', 'IPTV Smarters Pro', 'Sparkle TV', 'Kodi'],
    downloaderCode: '272483 / 78522',
    headline: 'Best IPTV for Nvidia Shield TV Pro (2026) — AI Upscaling & 4K Multi-View',
    subheadline:
      'Configure TiviMate Premium, AI-Enhanced 4K Upscaling, USB/SMB DVR recording, and Multi-View sports grids on Nvidia Shield TV Pro with zero lag.',
    metaTitle: 'Nvidia Shield TV Pro IPTV Setup Guide (2026) — Best Apps & 4K AI Settings',
    metaDesc:
      'Complete IPTV configuration guide for Nvidia Shield TV Pro using TiviMate Premium, Gigabit Ethernet, Dolby TrueHD passthrough, and 4K AI upscaling.',
    specs: [
      { label: 'Chipset & GPU', value: 'NVIDIA Tegra X1+ with Real-Time AI 4K Upscaling' },
      { label: 'Wired Network', value: 'Built-in 1 Gbps Ethernet + Dual USB 3.0 Ports' },
      { label: 'Top Recommended Player', value: 'TiviMate Premium (Native Play Store Install)' },
      { label: 'Audio Format', value: 'Dolby Atmos / DTS-HD Passthrough via HDMI' },
    ],
    steps: [
      {
        name: 'Install TiviMate Directly from Google Play Store',
        text: 'Open the Google Play Store on your Nvidia Shield TV Pro, search for TiviMate IPTV Player, and install it natively without needing sideloading.',
      },
      {
        name: 'Add Your RedStream Xtream Codes Playlist',
        text: 'Open TiviMate > Add Playlist > Xtream Codes login, and enter your Server URL, Username, and Password received via WhatsApp.',
      },
      {
        name: 'Enable AI-Enhanced 4K Upscaling on Shield',
        text: 'In Shield Settings > Display & Sound > AI Upscaling, select AI-Enhanced (Medium Detail) so 1080p 60fps sports channels upscale sharply on 4K OLED screens.',
      },
      {
        name: 'Attach USB 3.0 Drive or SMB Share for Live DVR Recording',
        text: 'Plug a USB 3.0 drive into the Shield rear port and map it inside TiviMate Settings > Other > Recording for scheduled live sports DVR.',
      },
    ],
    tips: [
      'Always wire Nvidia Shield TV Pro via Cat6 Ethernet to use full 1 Gbps bandwidth when running 4-screen Multi-View.',
      'Set Shield Processor Mode to Max Performance and Fan Mode to Cool during multi-hour UFC or Champions League sessions.',
    ],
    faqs: [
      {
        question: 'Why is Nvidia Shield TV Pro considered the best IPTV box for TiviMate?',
        answer:
          'Unlike low-RAM TV sticks, Shield Pro combines desktop-class Tegra X1+ decoding, built-in Gigabit Ethernet, 3 GB RAM, and AI 4K upscaling so 4-screen Multi-View and USB DVR recording run effortlessly.',
      },
      {
        question: 'Does Nvidia Shield TV Pro require Downloader to install TiviMate?',
        answer:
          'No. Because Nvidia Shield runs certified Google Android TV, TiviMate IPTV Player installs directly from the official Google Play Store in seconds.',
      },
      {
        question: 'Can I test 4K sports bitrates on my Nvidia Shield before subscribing?',
        answer:
          'Yes. Request a 24-hour VIP test line on WhatsApp and test both 60FPS sports and Multi-View directly on your Shield Pro.',
      },
    ],
  },
  'android-tv-box': {
    slug: 'android-tv-box',
    name: 'Android TV & Google TV',
    badge: 'Sony • TCL • Hisense • Formuler',
    osName: 'Android TV / Google TV',
    recommendedApps: ['TiviMate', 'IPTV Smarters Pro', 'IBO Player Pro', 'Sparkle TV'],
    downloaderCode: '272483 / 78522',
    headline: 'Best IPTV Setup for Android TV & Google TV Boxes (2026 Guide)',
    subheadline:
      'Step-by-step setup guide for Sony Bravia, TCL, Hisense, Chromecast 4K, Google TV Streamer, and Formuler Z11 using Play Store or Downloader codes.',
    metaTitle: 'Android TV & Google TV IPTV Setup Guide (2026) — Best Players & Codes',
    metaDesc:
      'Install and optimize IPTV on Sony, TCL, Hisense Google TV, Formuler, and Chromecast 4K with TiviMate or Smarters Pro. Request a 24h test on WhatsApp.',
    specs: [
      { label: 'Supported Brands', value: 'Sony Bravia, TCL, Hisense, Xiaomi Mi Box, Formuler, Onn 4K' },
      { label: 'Best IPTV Apps', value: 'TiviMate, IPTV Smarters Pro, IBO Player Pro' },
      { label: 'Login Protocol', value: 'Xtream Codes API (Fast EPG & Catch-Up Sync)' },
      { label: 'Network DNS', value: 'Private DNS / Static IP DNS 1.1.1.1 or 8.8.8.8' },
    ],
    steps: [
      {
        name: 'Install TiviMate or Downloader from Google Play Store',
        text: 'Open Google Play Store on your Android TV or Google TV home screen, search for TiviMate (or Downloader by AFTVnews to install IPTV Smarters Pro code 78522).',
      },
      {
        name: 'Connect Using RedStream Xtream Codes Credentials',
        text: 'Select Xtream Codes Login and input your Server URL, Username, and Password delivered via WhatsApp support.',
      },
      {
        name: 'Set Video Decoder to Hardware (HW) for HEVC Streams',
        text: 'Open your player Playback settings and ensure Video Decoder is set to Hardware (HW) to keep 4K H.265 channels silky smooth.',
      },
      {
        name: 'Configure Static DNS & Turn Off Unused Background Apps',
        text: 'Switch TV Wi-Fi IP settings to Static DNS 1.1.1.1 and restrict background processes if using entry-level 2 GB RAM Google TV televisions.',
      },
    ],
    tips: [
      'Google TV televisions with 100 Mbps LAN ports often get faster burst throughput over 5 GHz Wi-Fi placed within clear line of sight of the router.',
      'For Formuler Z11 Pro / Pro Max boxes, enter Xtream Codes inside the built-in MYTVOnline3 app for instant satellite-style EPG navigation.',
    ],
    faqs: [
      {
        question: 'Which IPTV app works best on Sony, TCL, and Hisense Google TV?',
        answer:
          'TiviMate gives the fastest channel switching and EPG grid on Android TV and Google TV, while IPTV Smarters Pro offers an intuitive Movies and Series layout for families.',
      },
      {
        question: 'Can I run RedStream IPTV on Xiaomi TV Box S, Onn 4K, or Chromecast with Google TV?',
        answer:
          'Yes. Any Android TV or Google TV box running Android 9 or newer supports TiviMate, IBO Player Pro, and IPTV Smarters Pro with full 4K playback.',
      },
      {
        question: 'Do I get technical help if I need assistance setting up my Android TV?',
        answer:
          'Yes—our support team guides you step-by-step on WhatsApp until your channels, EPG TV guide, and 4K VOD library load smoothly.',
      },
    ],
  },
};

export const DEVICE_SLUGS = Object.keys(DEVICE_GUIDES);
