import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import { Language } from '../types';

const codes = [
  { name: 'IBO Player', code: '1171959', note: 'Alt codes: 191060 / 923441', badge: 'Popular' },
  { name: 'IboPro Player', code: '481220', note: 'Direct APK Fast Download', badge: null },
  { name: 'Vu Player Pro', code: '327187', note: 'Ultra HD 4K Certified', badge: 'Official' },
  { name: 'IPTV Smarters Pro', code: '702807', note: 'Alt: 5336197 (v3.1.5)', badge: 'Top Rated' },
  { name: 'XCIPTV Player', code: '834339', note: 'Built-in Multi-screen Engine', badge: null },
  { name: 'Set IPTV', code: '183103', note: 'Quick Setup for Smart TVs', badge: null },
];

const downloaderCopy: Record<Language, { badge: string; title: string; subtitle: string; copy: string; copied: string }> = {
  en: {
    badge: 'Downloader App Shortcodes',
    title: 'Quick Downloader Codes',
    subtitle: 'Enter these numerical codes into the Downloader by AFTVnews app on Firestick, Smart TV, or Android TV to install your player in seconds.',
    copy: 'Copy',
    copied: 'Copied',
  },
  fr: {
    badge: 'Codes Rapides Downloader',
    title: 'Codes d’Installation Directe',
    subtitle: 'Entrez ces codes dans l’application Downloader (AFTVnews) sur Firestick, Smart TV ou Android TV pour installer votre lecteur en quelques secondes.',
    copy: 'Copier',
    copied: 'Copié',
  },
  ar: {
    badge: 'أكواد تطبيق Downloader السريعة',
    title: 'أكواد التحميل المباشر للتطبيقات',
    subtitle: 'أدخل هذه الأرقام داخل تطبيق Downloader على Firestick أو Smart TV أو Android TV لتثبيت المشغل في ثوانٍ.',
    copy: 'نسخ',
    copied: 'تم النسخ',
  },
  es: {
    badge: 'Códigos Rápidos Downloader',
    title: 'Códigos de Descarga Directa',
    subtitle: 'Introduce estos códigos en la app Downloader by AFTVnews en Firestick, Smart TV o Android TV para instalar tu reproductor al instante.',
    copy: 'Copiar',
    copied: 'Copiado',
  },
  de: {
    badge: 'Downloader Kurz-Codes',
    title: 'Schnelle Downloader-Codes',
    subtitle: 'Geben Sie diese Zahlencodes in die Downloader-App auf Firestick, Smart TV oder Android TV ein, um den Player direkt zu installieren.',
    copy: 'Kopieren',
    copied: 'Kopiert',
  },
  nl: {
    badge: 'Downloader Snelcodes',
    title: 'Directe Downloader Codes',
    subtitle: 'Voer deze cijfercodes in de Downloader-app op Firestick, Smart TV of Android TV in om uw speler binnen enkele seconden te installeren.',
    copy: 'Kopieer',
    copied: 'Gekopieerd',
  },
  ru: {
    badge: 'Коды для Downloader',
    title: 'Быстрые коды установки',
    subtitle: 'Введите эти коды в приложении Downloader на Firestick, Smart TV или Android TV для мгновенной установки плеера.',
    copy: 'Копировать',
    copied: 'Скопировано',
  },
};

interface DownloaderCodesProps {
  currentLang?: Language;
}

export default function DownloaderCodes({ currentLang = 'en' }: DownloaderCodesProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const copy = downloaderCopy[currentLang] || downloaderCopy.en;

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    });
  };

  return (
    <section className="py-20 bg-[#060608] border-t border-white/[0.06] relative" id="downloader-codes">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-[#FF1E27]/10 border border-[#FF1E27]/25 text-[#FF4D54] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <Download className="w-3.5 h-3.5" />
            <span>{copy.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            {copy.title}
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">{copy.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {codes.map(app => (
            <div
              key={app.code}
              className="rounded-2xl bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/45 p-5 flex flex-col justify-between transition-all duration-200"
            >
              <div className="flex justify-between items-center gap-2 mb-3">
                <h3 className="text-base font-bold text-white">{app.name}</h3>
                {app.badge && (
                  <span className="text-[10px] uppercase tracking-wider bg-[#FF1E27]/15 border border-[#FF1E27]/30 text-[#FF4D54] px-2.5 py-0.5 rounded-full font-bold">
                    {app.badge}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between bg-black/60 px-4 py-3 rounded-xl my-1.5 border border-white/[0.08]">
                <span className="font-mono text-2xl tracking-wider text-white font-extrabold tabular-nums">
                  {app.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(app.code)}
                  className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    copiedCode === app.code
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-white/10 text-white hover:bg-[#FF1E27] border border-transparent'
                  }`}
                  aria-label={`Copy code ${app.code}`}
                >
                  {copiedCode === app.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{copy.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copy.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-zinc-400 mt-2">{app.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
