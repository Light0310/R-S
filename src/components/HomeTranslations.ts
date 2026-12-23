import { Language } from '../types';
import { PricingCopy } from './sections/PricingSection';

export interface HomeCopy {
  badge: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroSpecs: [string, string, string];
  stats: [
    { value: string; label: string },
    { value: string; label: string },
    { value: string; label: string }
  ];
  featuresTitle: string;
  featuresSubtitle: string;
  features: [
    { title: string; desc: string },
    { title: string; desc: string },
    { title: string; desc: string },
    { title: string; desc: string }
  ];
  showcaseTitle: string;
  showcaseSubtitle: string;
  devicesTitle: string;
  devicesSubtitle: string;
  pricing: PricingCopy;
  testimonialsTitle: string;
  testimonialsSubtitle: string;
}

export const homeCopyByLang: Record<Language, HomeCopy> = {
  en: {
    badge: '#1 Best 4K IPTV • Anti-Freeze 9.0',
    heroTitleLine1: 'Best 4K IPTV Service.',
    heroTitleHighlight: 'Zero Buffering.',
    heroSubtitle:
      'Get the #1 rated RedStream™ 4K IPTV subscription with 20,000+ live global channels and 60,000+ movies & series on Smart TV, Firestick, Apple TV, and mobile.',
    heroPrimaryCta: 'View Packs & Pricing',
    heroSecondaryCta: 'Get 12 Months VIP (€49)',
    heroSpecs: ['5-Min Activation', '99.9% Server Uptime', '24/7 Engineer Support'],
    stats: [
      { value: '20,000+', label: 'Live 4K & HD Channels' },
      { value: '99.9%', label: 'Anti-Freeze Uptime' },
      { value: '4.9 / 5', label: 'Verified User Rating' },
    ],
    featuresTitle: 'Engineered for Peak Match Nights',
    featuresSubtitle:
      'Dedicated European & global CDN clusters keep 60fps sports feeds smooth even when millions tune in at once.',
    features: [
      {
        title: 'Anti-Freeze 9.0 Routing',
        desc: 'Intelligent load balancing bypasses ISP throttling during Champions League, Premier League, and UFC events.',
      },
      {
        title: '5-Minute Setup',
        desc: 'Instant WhatsApp activation with step-by-step TiviMate, IBO Player, and Smarters configuration.',
      },
      {
        title: 'True 4K HDR 60 FPS',
        desc: 'Hardware-accelerated HEVC streams with crisp stadium audio and zero compression artifacts.',
      },
      {
        title: '24/7 Human Support',
        desc: 'Direct real-time help on WhatsApp until your TV or streaming stick is running smoothly.',
      },
    ],
    showcaseTitle: 'Cinema & Series Grid',
    showcaseSubtitle:
      '60,000+ on-demand movies and full box sets updated weekly with multi-language audio and subtitles.',
    devicesTitle: 'Works on Every Screen You Own',
    devicesSubtitle: 'Optimized playlists for Smart TVs, streaming sticks, and mobile apps—set up in under 5 minutes.',
    pricing: {
      eyebrow: 'Simple & Transparent Packs',
      title: 'Choose Your 4K Streaming & IPTV Pack',
      subtitle: '1 Pack unlocks 20,000+ Live Channels & 60,000+ Cinema & Series (VOD) in 4K UHD. Instant activation.',
      step1: 'Choose Pack',
      step2: 'Proceed to Payment',
      step3: 'Watch in 4K',
      singleScreen: '1 Screen',
      dualScreen: '2 Screens',
      popularTag: 'Best Value • -66%',
      orderBtn: 'Select & Pay',
      trialBannerTitle: 'Want to test stream speed before choosing a pack?',
      trialBannerDesc: 'Try full 4K sports & 60,000+ VOD movies/series for 24 hours.',
      trialBtn: 'Get 24h Trial',
      plans: {
        m1Name: '1 Month',
        m1Desc: 'Flexible monthly pass with full 4K VOD movies, series & live sports.',
        m6Name: '6 Months',
        m6Desc: 'Ideal for cinema series and the football, UFC, and Formula 1 season.',
        m12Name: '12 Months VIP',
        m12Desc: 'Our #1 all-in-one annual 4K pack — lowest cost per month, save 66% vs monthly.',
      },
      features: {
        channels: '20,000+ Live Global Channels',
        vod: '60,000+ Streaming Movies & Series (VOD)',
        quality: 'Native 4K UHD & 60 FPS HDR',
        antifreeze: 'Anti-Freeze 9.0 Load Balancing',
        support: '24/7 Priority WhatsApp Support',
      },
    },
    testimonialsTitle: 'Trusted by 375+ Active Streamers',
    testimonialsSubtitle: '4.9 / 5 average rating across Smart TV, Firestick, and Apple TV setups.',
  },
  fr: {
    badge: 'Meilleur IPTV 4K • Anti-Freeze 9.0',
    heroTitleLine1: 'Meilleur Abonnement IPTV 4K.',
    heroTitleHighlight: 'Zéro Coupure.',
    heroSubtitle:
      'Profitez du meilleur abonnement IPTV RedStream™ : 20 000+ chaînes mondiales et 60 000 films & séries en 4K 60fps sur Smart TV, Firestick, Apple TV et mobile.',
    heroPrimaryCta: 'Voir les Packs & Tarifs',
    heroSecondaryCta: 'Pack 12 Mois VIP (€49)',
    heroSpecs: ['Activation en 5 min', 'Disponibilité 99,9%', 'Support Humain 24/7'],
    stats: [
      { value: '20 000+', label: 'Chaînes 4K & Full HD' },
      { value: '99.9%', label: 'Stabilité Anti-Coupure' },
      { value: '4.9 / 5', label: 'Note Moyenne Clients' },
    ],
    featuresTitle: 'Conçu pour les Grands Matchs',
    featuresSubtitle:
      'Des clusters européens dédiés maintiennent une fluidité parfaite en 60fps même lors des pics d’audience.',
    features: [
      {
        title: 'Technologie Anti-Freeze 9.0',
        desc: 'Équilibrage intelligent évitant le bridage FAI pendant la Ligue des Champions et la Ligue 1.',
      },
      {
        title: 'Installation en 5 Minutes',
        desc: 'Activation rapide via WhatsApp avec configuration guidée sur TiviMate, IBO Player ou Smarters.',
      },
      {
        title: 'Vraie 4K HDR 60 FPS',
        desc: 'Flux HEVC fluides avec son immersif et image nette sans perte de qualité.',
      },
      {
        title: 'Support WhatsApp 24/7',
        desc: 'Une équipe réelle vous accompagne jusqu’au lancement de votre première chaîne.',
      },
    ],
    showcaseTitle: 'Catalogue Cinéma & Séries',
    showcaseSubtitle:
      'Plus de 60 000 films et séries mis à jour chaque semaine avec audio et sous-titres multilingues.',
    devicesTitle: 'Compatible Avec Tous Vos Écrans',
    devicesSubtitle: 'Optimisé pour Samsung/LG Smart TV, Firestick, Android TV, Apple TV et PC.',
    pricing: {
      eyebrow: 'Packs Clairs & Sans Engagement',
      title: 'Choisissez Votre Pack Streaming & IPTV 4K',
      subtitle: 'Tout-en-un : 60 000+ Films & Séries VOD + 20 000+ Chaînes Sport & TV 4K dans un seul abonnement.',
      step1: 'Choisir votre Pack',
      step2: 'Procéder au Paiement',
      step3: 'Regarder en 4K',
      singleScreen: '1 Écran',
      dualScreen: '2 Écrans',
      popularTag: 'Le Plus Choisi • -66%',
      orderBtn: 'Commander ce Pack',
      trialBannerTitle: 'Envie de tester la qualité avant de choisir un pack ?',
      trialBannerDesc: 'Testez toutes nos chaînes sportives, films et séries VOD en 4K pendant 24h.',
      trialBtn: 'Tester 24h',
      plans: {
        m1Name: 'Pack 1 Mois',
        m1Desc: 'Accès mensuel sans engagement : films, séries VOD et sport en direct.',
        m6Name: 'Pack 6 Mois',
        m6Desc: 'Idéal pour les séries et toute la saison de football & Formule 1.',
        m12Name: 'Pack 12 Mois VIP',
        m12Desc: 'Le pack annuel complet — le meilleur tarif par mois avec 66% d’économie.',
      },
      features: {
        channels: '20 000+ Chaînes Mondiales & Sport',
        vod: '60 000+ Films, Séries & Nouveautés (VOD)',
        quality: 'Qualité Native 4K UHD 60 FPS',
        antifreeze: 'Serveurs Anti-Freeze 9.0',
        support: 'Support VIP WhatsApp 24/7',
      },
    },
    testimonialsTitle: 'Adopté par 375+ Abonnés Actifs',
    testimonialsSubtitle: 'Note moyenne de 4,9 / 5 sur Smart TV, Firestick et Apple TV.',
  },
  ar: {
    badge: 'أفضل سيرفر IPTV 4K • تقنية Anti-Freeze 9.0',
    heroTitleLine1: 'أفضل اشتراك IPTV بجودة 4K.',
    heroTitleHighlight: 'بدون أي تقطيع.',
    heroSubtitle:
      'احصل على أقوى اشتراك IPTV مستقر مع RedStream™: أكثر من 20,000 قناة مباشرة و60,000 فيلم ومسلسل بدقة 4K بمعدل 60 إطاراً على الشاشات الذكية و Firestick و Apple TV.',
    heroPrimaryCta: 'عرض الباقات والأسعار',
    heroSecondaryCta: 'باقة 12 شهراً VIP (€49)',
    heroSpecs: ['تفعيل في 5 دقائق', 'ثبات 99.9%', 'دعم فني بشري 24/7'],
    stats: [
      { value: '+20,000', label: 'قناة مباشرة 4K و HD' },
      { value: '99.9%', label: 'استقرار السيرفرات' },
      { value: '4.9 / 5', label: 'تقييم المشتركين' },
    ],
    featuresTitle: 'مصمم لأوقات المباريات الكبرى',
    featuresSubtitle:
      'سيرفرات أوروبية وعالمية مخصصة تضمن سلاسة البث بدقة 60FPS حتى في أوقات الذروة.',
    features: [
      {
        title: 'تقنية Anti-Freeze 9.0',
        desc: 'توزيع ذكي للحمل يتجاوز تقييد شركات الإنترنت أثناء دوري الأبطال والدوريات الكبرى.',
      },
      {
        title: 'إعداد في 5 دقائق',
        desc: 'تفعيل فوري عبر واتساب مع شرح خطوة بخطوة لتطبيقات TiviMate و IBO Player.',
      },
      {
        title: 'جودة 4K HDR حقيقية',
        desc: 'بث مستقر بتقنية HEVC مع صوت محيطي وصورة فائقة الوضوح.',
      },
      {
        title: 'دعم فني 24/7 على واتساب',
        desc: 'فريق حقيقي يساعدك لحظة بلحظة حتى يشتغل البث على شاشتك بنجاح.',
      },
    ],
    showcaseTitle: 'مكتبة السينما والمسلسلات',
    showcaseSubtitle:
      'أكثر من 60,000 فيلم ومسلسل محدثة أسبوعياً مع ترجمات وملفات صوتية متعددة اللغات.',
    devicesTitle: 'يعمل على جميع أجهزتك',
    devicesSubtitle: 'متوافق بالكامل مع Samsung و LG Smart TV و Firestick و Android TV و Apple TV.',
    pricing: {
      eyebrow: 'باقات واضحة وبدون التزام',
      title: 'اختر باقة البث والأفلام والرياضة 4K',
      subtitle: 'اشتراك واحد يجمع +20,000 قناة مباشرة و+60,000 فيلم ومسلسل 4K مع تفعيل فوري.',
      step1: 'اختر الباقة',
      step2: 'إتمام الدفع عبر واتساب',
      step3: 'شاهد بجودة 4K',
      singleScreen: 'شاشة واحدة',
      dualScreen: 'شاشتان',
      popularTag: 'الأكثر طلباً • خصم 66%',
      orderBtn: 'اختر وادفع الآن',
      trialBannerTitle: 'تريد اختبار جودة السيرفر قبل اختيار الباقة؟',
      trialBannerDesc: 'جرّب القنوات الرياضية ومكتبة الأفلام والمسلسلات لمدة 24 ساعة.',
      trialBtn: 'تجربة 24 ساعة',
      plans: {
        m1Name: 'باقة شهر واحد',
        m1Desc: 'اشتراك شهري مرن شامل مكتبة الأفلام والمسلسلات والقنوات الرياضية.',
        m6Name: 'باقة 6 أشهر',
        m6Desc: 'مثالية لمتابعة موسم كرة القدم والأفلام الجديدة بأقل سعر.',
        m12Name: 'باقة 12 شهراً VIP',
        m12Desc: 'الباقة السنوية الأوفر — أقل تكلفة شهرية مع خصم 66% مقارنة بالاشتراك الشهري.',
      },
      features: {
        channels: 'أكثر من 20,000 قناة عالمية ورياضية',
        vod: 'أكثر من 60,000 فيلم ومسلسل (VOD 4K)',
        quality: 'جودة 4K UHD بمعدل 60 إطار',
        antifreeze: 'سيرفرات Anti-Freeze 9.0',
        support: 'دعم VIP عبر واتساب 24/7',
      },
    },
    testimonialsTitle: 'ثقة أكثر من 375 مشترك نشط',
    testimonialsSubtitle: 'تقييم 4.9 / 5 عبر أجهزة Smart TV و Firestick و Apple TV.',
  },
  es: {
    badge: 'Mejor IPTV 4K • Anti-Freeze 9.0',
    heroTitleLine1: 'Mejor Servicio IPTV 4K.',
    heroTitleHighlight: 'Sin Cortes.',
    heroSubtitle:
      'Consigue la mejor suscripción IPTV RedStream™ con más de 20,000 canales en vivo y 60,000 películas y series en 4K 60fps para Smart TV, Firestick y Apple TV.',
    heroPrimaryCta: 'Ver Packs y Precios',
    heroSecondaryCta: 'Pack 12 Meses VIP (€49)',
    heroSpecs: ['Activación en 5 min', '99.9% Estabilidad', 'Soporte 24/7'],
    stats: [
      { value: '20,000+', label: 'Canales en Vivo 4K' },
      { value: '99.9%', label: 'Tiempo Activo' },
      { value: '4.9 / 5', label: 'Valoración Media' },
    ],
    featuresTitle: 'Diseñado para Grandes Partidos',
    featuresSubtitle:
      'Servidores dedicados mantienen los partidos a 60fps fluidos incluso en horas pico.',
    features: [
      { title: 'Anti-Freeze 9.0', desc: 'Balanceo inteligente para evitar bloqueos de operadores durante LaLiga y Champions.' },
      { title: 'Configuración en 5 Min', desc: 'Activación rápida por WhatsApp con guía para TiviMate e IBO Player.' },
      { title: 'Calidad 4K HDR 60 FPS', desc: 'Transmisiones nítidas sin compresión excesiva en todas tus pantallas.' },
      { title: 'Soporte 24/7 en WhatsApp', desc: 'Asistencia real hasta que tu Smart TV o Firestick funcione perfectamente.' },
    ],
    showcaseTitle: 'Catálogo de Cine y Series',
    showcaseSubtitle: 'Más de 60,000 títulos bajo demanda actualizados cada semana con audio y subtítulos.',
    devicesTitle: 'Compatible con Todos tus Dispositivos',
    devicesSubtitle: 'Optimizado para Samsung, LG, Firestick, Android TV, Apple TV y PC.',
    pricing: {
      eyebrow: 'Precios Claros',
      title: 'Elige tu Suscripción IPTV 4K',
      subtitle: 'Sin cargos ocultos. Activación directa por WhatsApp.',
      step1: 'Elige tu Plan',
      step2: 'Proceder al Pago',
      step3: 'Disfruta en 4K',
      singleScreen: '1 Pantalla',
      dualScreen: '2 Pantallas',
      popularTag: 'Más Elegido • -66%',
      orderBtn: 'Elegir y Pagar',
      trialBannerTitle: '¿Quieres probar la velocidad antes de comprar?',
      trialBannerDesc: 'Accede durante 24 horas a canales deportivos 4K y catálogo VOD completo.',
      trialBtn: 'Prueba 24h',
      plans: {
        m1Name: '1 Mes',
        m1Desc: 'Acceso mensual flexible con deportes y cine 4K.',
        m6Name: '6 Meses',
        m6Desc: 'Ideal para toda la temporada de fútbol y Fórmula 1.',
        m12Name: '12 Meses VIP',
        m12Desc: 'Pase anual completo — ahorra más del 65%.',
      },
      features: {
        channels: '20,000+ Canales en Vivo',
        vod: '60,000+ Películas y Series',
        quality: 'Calidad 4K UHD 60 FPS',
        antifreeze: 'Tecnología Anti-Freeze 9.0',
        support: 'Soporte Prioritario 24/7',
      },
    },
    testimonialsTitle: 'Más de 375 Suscriptores Activos',
    testimonialsSubtitle: 'Valoración de 4.9 / 5 en Smart TV, Firestick y Apple TV.',
  },
  de: {
    badge: 'Bestes 4K IPTV • Anti-Freeze 9.0',
    heroTitleLine1: 'Bestes 4K IPTV Abo.',
    heroTitleHighlight: 'Ohne Ruckeln.',
    heroSubtitle:
      'Testsieger 4K IPTV Anbieter RedStream™: Über 20.000 Live-Sender und 60.000 Filme & Serien in nativem 4K 60fps für Smart TV, Firestick und Apple TV.',
    heroPrimaryCta: 'Pakete & Preise ansehen',
    heroSecondaryCta: '12 Monate VIP (€49)',
    heroSpecs: ['Setup in 5 Min', '99,9% Uptime', '24/7 Support'],
    stats: [
      { value: '20.000+', label: 'Live-Sender in 4K' },
      { value: '99.9%', label: 'Server-Stabilität' },
      { value: '4.9 / 5', label: 'Kundenbewertung' },
    ],
    featuresTitle: 'Gebaut für Große Spieltage',
    featuresSubtitle:
      'Dedizierte europäische Server-Cluster garantieren flüssige 60fps-Übertragungen ohne Pufferung.',
    features: [
      { title: 'Anti-Freeze 9.0 Routing', desc: 'Intelligente Lastverteilung umgeht Drosselung bei Bundesliga und Champions League.' },
      { title: 'In 5 Minuten startklar', desc: 'Schnelle Aktivierung per WhatsApp inklusive TiviMate-Anleitung.' },
      { title: 'Echtes 4K HDR 60 FPS', desc: 'Gestochen scharfe HEVC-Streams mit brillantem Ton auf jedem Fernseher.' },
      { title: '24/7 Direktsupport', desc: 'Echte Techniker helfen Ihnen per WhatsApp bis alles reibungslos läuft.' },
    ],
    showcaseTitle: 'Kino & Serien Galerie',
    showcaseSubtitle: 'Über 60.000 Filme und Serien auf Abruf mit wöchentlichen Updates.',
    devicesTitle: 'Auf Allen Geräten Verfügbar',
    devicesSubtitle: 'Optimiert für Samsung, LG, Firestick, Android TV, Apple TV und PC.',
    pricing: {
      eyebrow: 'Klare Preise',
      title: 'Wählen Sie Ihr 4K IPTV Abo',
      subtitle: 'Keine versteckten Gebühren. Direkt per WhatsApp aktivieren.',
      step1: 'Tarif wählen',
      step2: 'Zur Zahlung',
      step3: 'In 4K streamen',
      singleScreen: '1 Gerät',
      dualScreen: '2 Geräte',
      popularTag: 'Bester Wert • -66%',
      orderBtn: 'Wählen & Zahlen',
      trialBannerTitle: 'Möchten Sie die Stream-Qualität vorher testen?',
      trialBannerDesc: 'Testen Sie 24 Stunden lang alle 4K-Sportkanäle und die komplette Mediathek.',
      trialBtn: '24h Testzugang',
      plans: {
        m1Name: '1 Monat',
        m1Desc: 'Flexibler Monatszugang mit vollem 4K-Angebot.',
        m6Name: '6 Monate',
        m6Desc: 'Ideal für die komplette Bundesliga- und F1-Saison.',
        m12Name: '12 Monate VIP',
        m12Desc: 'Komplettes Jahresabo — über 65 % günstiger.',
      },
      features: {
        channels: '20.000+ Live-Sender',
        vod: '60.000+ Filme & Serien',
        quality: 'Natives 4K UHD & 60 FPS',
        antifreeze: 'Anti-Freeze 9.0 Server',
        support: '24/7 WhatsApp VIP-Support',
      },
    },
    testimonialsTitle: 'Über 375 Zufriedene Nutzer',
    testimonialsSubtitle: '4,9 / 5 Durchschnittsbewertung auf Smart TV und Firestick.',
  },
  nl: {
    badge: 'Beste 4K IPTV • Anti-Freeze 9.0',
    heroTitleLine1: 'Beste 4K IPTV Abonnement.',
    heroTitleHighlight: 'Zonder Haperingen.',
    heroSubtitle:
      'Het best beoordeelde RedStream™ IPTV abonnement met 20.000+ live zenders en 60.000+ films & series in 4K 60fps voor Smart TV, Firestick en Apple TV.',
    heroPrimaryCta: 'Bekijk Pakketten & Prijzen',
    heroSecondaryCta: '12 Maanden VIP (€49)',
    heroSpecs: ['Binnen 5 min actief', '99,9% Uptime', '24/7 Support'],
    stats: [
      { value: '20.000+', label: 'Live 4K & HD Zenders' },
      { value: '99.9%', label: 'Serverstabiliteit' },
      { value: '4.9 / 5', label: 'Klantbeoordeling' },
    ],
    featuresTitle: 'Gebouwd voor Topwedstrijden',
    featuresSubtitle:
      'Europese CDN-servers houden 60fps sportstreams vloeiend tijdens piekmomenten.',
    features: [
      { title: 'Anti-Freeze 9.0', desc: 'Slimme routering voorkomt vertraging tijdens Eredivisie, Premier League en F1.' },
      { title: 'Binnen 5 Minuten Klaar', desc: 'Snelle activatie via WhatsApp met directe TiviMate- en IBO-hulp.' },
      { title: 'Echt 4K HDR 60 FPS', desc: 'Scherpe beeldkwaliteit zonder haperingen op al uw schermen.' },
      { title: '24/7 WhatsApp Support', desc: 'Direct persoonlijk contact totdat uw eerste stream perfect draait.' },
    ],
    showcaseTitle: 'Films & Series Overzicht',
    showcaseSubtitle: 'Meer dan 60.000 on-demand titels wekelijks bijgewerkt met ondertiteling.',
    devicesTitle: 'Werkt op Elk Scherm',
    devicesSubtitle: 'Volledig geoptimaliseerd voor Samsung, LG, Firestick, Android TV en Apple TV.',
    pricing: {
      eyebrow: 'Transparante Prijzen',
      title: 'Kies Uw 4K IPTV Abonnement',
      subtitle: 'Geen verborgen kosten. Activeer direct via WhatsApp.',
      step1: 'Kies Pakket',
      step2: 'Naar Betalen',
      step3: 'Kijk in 4K',
      singleScreen: '1 Scherm',
      dualScreen: '2 Schermen',
      popularTag: 'Meest Gekozen • -66%',
      orderBtn: 'Kies & Betaal',
      trialBannerTitle: 'Eerst de snelheid en beeldkwaliteit testen?',
      trialBannerDesc: 'Probeer 24 uur lang al onze 4K sportkanalen en films uit.',
      trialBtn: '24u Testen',
      plans: {
        m1Name: '1 Maand',
        m1Desc: 'Flexibel maandabonnement met alle 4K zenders.',
        m6Name: '6 Maanden',
        m6Desc: 'Ideaal voor het hele voetbal- en Formule 1-seizoen.',
        m12Name: '12 Maanden VIP',
        m12Desc: 'Compleet jaarpakket — bespaar ruim 65%.',
      },
      features: {
        channels: '20.000+ Live Zenders',
        vod: '60.000+ Films & Series',
        quality: 'Native 4K UHD & 60 FPS',
        antifreeze: 'Anti-Freeze 9.0 Servers',
        support: '24/7 Prioriteit Support',
      },
    },
    testimonialsTitle: 'Vertrouwd door 375+ Kijkers',
    testimonialsSubtitle: '4,9 / 5 gemiddelde beoordeling op Smart TV en Firestick.',
  },
  ru: {
    badge: 'Лучшее 4K IPTV • Anti-Freeze 9.0',
    heroTitleLine1: 'Лучшее 4K IPTV ТВ.',
    heroTitleHighlight: 'Без буферизации.',
    heroSubtitle:
      'Надёжная подписка RedStream™ IPTV: более 20 000 телеканалов и 60 000 фильмов в 4K 60fps для Smart TV, Firestick, Apple TV и смартфонов.',
    heroPrimaryCta: 'Смотреть тарифы и цены',
    heroSecondaryCta: 'Пакет 12 месяцев VIP (€49)',
    heroSpecs: ['Запуск за 5 минут', 'Аптайм 99.9%', 'Поддержка 24/7'],
    stats: [
      { value: '20,000+', label: 'Каналов в 4K и HD' },
      { value: '99.9%', label: 'Стабильность серверов' },
      { value: '4.9 / 5', label: 'Рейтинг пользователей' },
    ],
    featuresTitle: 'Создано для главных матчей',
    featuresSubtitle:
      'Европейские серверные кластеры сохраняют плавные 60fps даже при максимальной нагрузке.',
    features: [
      { title: 'Технология Anti-Freeze 9.0', desc: 'Умная балансировка трафика защищает трансляции Лиги Чемпионов и UFC от зависаний.' },
      { title: 'Настройка за 5 минут', desc: 'Быстрая активация через WhatsApp с пошаговой помощью для TiviMate.' },
      { title: 'Нативный 4K HDR 60 FPS', desc: 'Четкая картинка HEVC без потери качества на большом экране.' },
      { title: 'Поддержка 24/7 в WhatsApp', desc: 'Живые специалисты помогут настроить плеер до первого запуска канала.' },
    ],
    showcaseTitle: 'Каталог кино и сериалов',
    showcaseSubtitle: 'Более 60 000 фильмов и сериалов с еженедельными обновлениями и субтитрами.',
    devicesTitle: 'Работает на любом экране',
    devicesSubtitle: 'Поддержка Samsung, LG Smart TV, Firestick, Android TV, Apple TV и ПК.',
    pricing: {
      eyebrow: 'Прозрачные тарифы',
      title: 'Выберите подписку IPTV 4K',
      subtitle: 'Без скрытых комиссий. Мгновенная активация через WhatsApp.',
      step1: 'Выберите тариф',
      step2: 'Перейти к оплате',
      step3: 'Смотрите в 4K',
      singleScreen: '1 экран',
      dualScreen: '2 экрана',
      popularTag: 'Хит продаж • -66%',
      orderBtn: 'Выбрать и оплатить',
      trialBannerTitle: 'Хотите проверить качество потока перед покупкой?',
      trialBannerDesc: 'Протестируйте все 4K спортивные каналы и кинотеку в течение 24 часов.',
      trialBtn: 'Тест 24ч',
      plans: {
        m1Name: '1 месяц',
        m1Desc: 'Гибкий доступ на месяц ко всем каналам и фильмам.',
        m6Name: '6 месяцев',
        m6Desc: 'Оптимально для всего футбольного сезона и Формулы-1.',
        m12Name: '12 месяцев VIP',
        m12Desc: 'Полный годовой доступ — экономия более 65%.',
      },
      features: {
        channels: '20 000+ мировых каналов',
        vod: '60 000+ фильмов и сериалов',
        quality: 'Нативное 4K UHD 60 FPS',
        antifreeze: 'Серверы Anti-Freeze 9.0',
        support: 'Приоритетная поддержка 24/7',
      },
    },
    testimonialsTitle: 'Нам доверяют 375+ зрителей',
    testimonialsSubtitle: 'Средняя оценка 4.9 / 5 на Smart TV и Firestick.',
  },
};
