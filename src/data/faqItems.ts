import { Language } from '../types';

export interface FAQItem {
  question: string;
  answer: string;
}

export const faqTranslations: Record<Language, { title: string; subtitle: string; items: FAQItem[] }> = {
  en: {
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know about setting up and streaming with RedStream.',
    items: [
      {
        question: 'What makes RedStream the best premium IPTV & Streaming subscription on the market?',
        answer:
          'RedStream leverages Anti-Freeze 9.0 server clusters paired with dedicated high-bandwidth routing and load balancing. This guarantees 99.9% uptime and stutter-free 4K 60fps streaming across live sports, cinema, and 20,000+ channels with ultra-low latency.',
      },
      {
        question: 'Which applications do you support, and how do I perform an IPTV Smarters Pro setup or IBO Player activation?',
        answer:
          'RedStream works across TiviMate, IPTV Smarters Pro, IBO Player, Vu Player Pro, and XCIPTV. Immediately after activation, our support team sends your M3U playlist and Xtream Codes via WhatsApp and walks you through setup on your screen in minutes.',
      },
      {
        question: 'Is RedStream considered the best IPTV service for Smart TV platforms?',
        answer:
          'Yes. RedStream streams use hardware-friendly H.265/HEVC and H.264 profiles tuned for Samsung Smart TV (Tizen OS), LG Smart TV (webOS), Sony/Philips/Hisense Android TV, Amazon Firestick 4K Max, Apple TV 4K, and MAG/Formuler boxes with sub-second channel switching.',
      },
      {
        question: 'Will I experience freezing or buffering during live sports broadcasts?',
        answer:
          'No. Anti-Freeze 9.0 deploys proactive capacity scaling across European and global Tier-1 transit nodes during Champions League, Premier League, La Liga, Formula 1, and UFC events so your live 60fps feed stays rock-solid without ISP throttling.',
      },
      {
        question: 'How fast is the setup and activation process?',
        answer:
          'Activation takes 5 to 10 minutes. Once you request a 24-hour test pass or subscription via WhatsApp, an engineer provisions your custom M3U / Xtream Codes login and guides you until your first 4K channel plays smoothly.',
      },
      {
        question: 'Can I use my subscription on multiple devices simultaneously?',
        answer:
          'You can install your credentials on Smart TV, mobile, tablet, PC, and Firestick. Each standard plan supports 1 active concurrent connection for maximum 4K bandwidth, and discounted 2-Screen / multi-room packages are available anytime on WhatsApp.',
      },
    ],
  },
  fr: {
    title: 'Foire Aux Questions',
    subtitle: 'Tout ce que vous devez savoir sur la configuration et la diffusion avec RedStream.',
    items: [
      {
        question: "Qu'est-ce qui fait de RedStream le meilleur abonnement IPTV & Streaming premium du marché ?",
        answer:
          "RedStream s'appuie sur des clusters Anti-Freeze 9.0 avec répartition de charge dédiée pour offrir 99,9% de disponibilité et une fluidité 4K 60fps sur plus de 20 000 chaînes et 60 000 VOD sans coupure.",
      },
      {
        question: "Quelles applications supportez-vous et comment installer IPTV Smarters Pro ou activer IBO Player ?",
        answer:
          "Nous sommes 100% compatibles avec TiviMate, IPTV Smarters Pro, IBO Player, Vu Player Pro et XCIPTV. Vos identifiants Xtream Codes et M3U sont livrés en quelques minutes sur WhatsApp avec accompagnement complet.",
      },
      {
        question: 'RedStream est-il adapté aux Smart TV Samsung, LG et Firestick ?',
        answer:
          "Oui, nos flux HEVC/4K sont optimisés pour Samsung Tizen, LG webOS, Android TV, Firestick 4K Max et Apple TV 4K afin d'obtenir un zapping en moins d'une seconde.",
      },
      {
        question: 'Vais-je rencontrer des coupures pendant la Ligue des Champions ou la Ligue 1 ?',
        answer:
          "Non. Le routage Anti-Freeze 9.0 contourne la saturation des opérateurs (Orange, Free, SFR, Bouygues) lors des grands matchs pour garder un flux 4K stable.",
      },
      {
        question: "Quel est le délai d'activation sur WhatsApp ?",
        answer:
          "L'activation prend 5 à 10 minutes : notre équipe vous envoie vos codes et vous guide jusqu'au lancement de la première chaîne 4K.",
      },
      {
        question: 'Puis-je utiliser mon abonnement sur plusieurs appareils ?',
        answer:
          "Vous pouvez l'installer sur tous vos écrans (TV, téléphone, tablette, PC). Le forfait standard autorise 1 écran actif en simultané, et des packs multi-écrans 2+ sont disponibles sur demande.",
      },
    ],
  },
  es: {
    title: 'Preguntas Frecuentes',
    subtitle: 'Todo lo que necesitas saber sobre la configuración y transmisión con RedStream.',
    items: [
      {
        question: '¿Qué hace que RedStream sea el mejor servicio IPTV 4K del mercado?',
        answer:
          'RedStream utiliza servidores IPTV privados con tecnología Anti-Freeze 9.0 y balanceo dinámico, garantizando un 99,9% de estabilidad en 20.000+ canales en vivo y deportes en 4K a 60 FPS sin cortes.',
      },
      {
        question: '¿Qué aplicaciones soportan para Smart TV, Firestick y móvil?',
        answer:
          'Somos compatibles con TiviMate, IPTV Smarters Pro, IBO Player, Vu Player Pro y XCIPTV. Te enviamos tus credenciales Xtream Codes y M3U por WhatsApp en 5–10 minutos.',
      },
      {
        question: '¿Funciona sin bloqueos de operadores durante partidos de LaLiga y Champions?',
        answer:
          'Sí, nuestros nodos europeos evitan la saturación y el throttling de Movistar, Orange, Digi y Vodafone en retransmisiones de máxima audiencia.',
      },
      {
        question: '¿Puedo solicitar una prueba de 24 horas antes de contratar?',
        answer:
          'Sí, puedes activar un pase de prueba de 24 horas directamente por WhatsApp para comprobar la calidad 4K en tu televisor o Firestick.',
      },
    ],
  },
  de: {
    title: 'Häufig Gestellte Fragen',
    subtitle: 'Alles über Einrichtung, Gerätekompatibilität und 4K-Streaming mit RedStream.',
    items: [
      {
        question: 'Warum ist RedStream der beste IPTV Anbieter für stabilen Live-Sport?',
        answer:
          'Unsere Anti-Freeze 9.0 IPTV Servercluster mit 10-Gbps-Routing verhindern Engpässe bei Bundesliga, Champions League, Formel 1 und UFC und liefern konstante 4K 60fps Streams.',
      },
      {
        question: 'Welche Apps und Geräte werden unterstützt?',
        answer:
          'Volle Unterstützung für TiviMate, IBO Player, IPTV Smarters Pro und XCIPTV auf Samsung Tizen, LG webOS, Fire TV Stick 4K Max, Apple TV 4K und Android TV.',
      },
      {
        question: 'Wie schnell erfolgt die Aktivierung über WhatsApp?',
        answer:
          'Innerhalb von 5 bis 10 Minuten erhalten Sie Ihre Xtream Codes und M3U-Daten inklusive kurzer Schritt-für-Schritt-Hilfe.',
      },
      {
        question: 'Kann ich vorab einen 24-Stunden-Testzugang erhalten?',
        answer:
          'Ja, über WhatsApp erhalten Sie sofort einen 24h-VIP-Testzugang für Ihren Smart TV oder Streaming-Stick.',
      },
    ],
  },
  nl: {
    title: 'Veelgestelde Vragen',
    subtitle: 'Alles over installatie, compatibiliteit en 4K live sport met RedStream.',
    items: [
      {
        question: 'Waarom kiezen kijkers voor RedStream als beste IPTV abonnement in Nederland?',
        answer:
          'Dankzij Anti-Freeze 9.0 en speciale Europese IPTV knooppunten voor KPN, Ziggo en Odido blijft uw 4K 60fps stream stabiel tijdens Eredivisie en Formule 1.',
      },
      {
        question: 'Welke apps en Smart TV’s worden ondersteund?',
        answer:
          'Ondersteuning voor TiviMate, IBO Player, IPTV Smarters Pro en XCIPTV op Samsung Tizen, LG webOS, Firestick 4K, Apple TV en Android TV.',
      },
      {
        question: 'Hoe snel wordt mijn toegang geactiveerd?',
        answer:
          'Binnen 5 tot 10 minuten ontvangt u uw M3U- of Xtream-inloggegevens direct via WhatsApp.',
      },
      {
        question: 'Kan ik eerst 24 uur testen?',
        answer:
          'Ja, via WhatsApp vraagt u direct een 24-uurs VIP-testlijn aan om 4K op uw eigen scherm te testen.',
      },
    ],
  },
  ru: {
    title: 'Часто Задаваемые Вопросы',
    subtitle: 'Всё о настройке и стабильном 4K-стриминге с RedStream.',
    items: [
      {
        question: 'Почему RedStream считается лучшим IPTV сервисом для 4K спорта?',
        answer:
          'Технология Anti-Freeze 9.0 и выделенные европейские IPTV узлы 10 Гбит/с обеспечивают стабильный поток 4K 60fps даже при максимальной нагрузке.',
      },
      {
        question: 'Какие устройства и приложения поддерживаются?',
        answer:
          'Полная совместимость с TiviMate, IPTV Smarters Pro, IBO Player и XCIPTV на Samsung Smart TV, LG webOS, Firestick 4K Max, Apple TV 4K и Android TV.',
      },
      {
        question: 'Как быстро приходит активация в WhatsApp?',
        answer:
          'В течение 5–10 минут вы получаете логин Xtream Codes или M3U-плейлист с пошаговой инструкцией по запуску.',
      },
      {
        question: 'Можно ли взять тест на 24 часа перед покупкой?',
        answer:
          'Да, напишите в WhatsApp и получите 24-часовой тестовый доступ для проверки качества на вашем экране.',
      },
    ],
  },
  ar: {
    title: 'الأسئلة الشائعة والاستفسارات',
    subtitle: 'كل ما تحتاج معرفته حول الإعداد والأجهزة المدعومة وجودة 4K مع RedStream.',
    items: [
      {
        question: 'ما الذي يجعل RedStream أفضل اشتراك IPTV 4K بدون تقطيع؟',
        answer:
          'تعتمد خوادم RedStream IPTV على تقنية Anti-Freeze 9.0 وتوزيع ذكي للأحمال عبر خوادم أوروبية وعالمية سريعة لضمان استقرار بنسبة 99.9% أثناء مباريات دوري الأبطال والدوريات الكبرى.',
      },
      {
        question: 'ما هي التطبيقات والأجهزة المدعومة؟',
        answer:
          'يدعم النظام TiviMate و IPTV Smarters Pro و IBO Player و XCIPTV على شاشات سامسونج (Tizen) وإل جي (webOS) و Firestick 4K Max و Apple TV و Android TV والهواتف.',
      },
      {
        question: 'كم يستغرق التفعيل عبر واتساب؟',
        answer:
          'التفعيل يتم خلال 5 إلى 10 دقائق فقط؛ نرسل لك بيانات Xtream Codes و M3U ونتابع معك خطوة بخطوة حتى يشتغل البث على شاشتك.',
      },
      {
        question: 'هل تتوفر تجربة مجانية لمدة 24 ساعة قبل الاشتراك؟',
        answer:
          'نعم، يمكنك طلب تجربة 24 ساعة مباشرة عبر واتساب للتأكد من جودة القنوات وثبات السيرفر على جهازك.',
      },
    ],
  },
};
