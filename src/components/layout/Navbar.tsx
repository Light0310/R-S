import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, ChevronDown, CheckCircle2, Menu, X, Play } from 'lucide-react';
import { Language } from '../../types';
import { useCheckout } from '../../context/CheckoutContext';

const languageNames: Record<Language, { native: string; flag: string; label: string }> = {
  en: { native: 'English', flag: '🇬🇧', label: 'EN' },
  fr: { native: 'Français', flag: '🇫🇷', label: 'FR' },
  ar: { native: 'العربية', flag: '🇲🇦', label: 'AR' },
  es: { native: 'Español', flag: '🇪🇸', label: 'ES' },
  de: { native: 'Deutsch', flag: '🇩🇪', label: 'DE' },
  nl: { native: 'Nederlands', flag: '🇳🇱', label: 'NL' },
  ru: { native: 'Русский', flag: '🇷🇺', label: 'RU' },
};

const validLanguages: Language[] = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'];

const navLabels: Record<
  Language,
  { home: string; live: string; showcase: string; pricing: string; devices: string; blog: string; cta: string }
> = {
  en: { home: 'Home', live: 'Live 4K', showcase: 'Catalog', pricing: 'Plans', devices: 'Devices', blog: 'Guides', cta: 'Get Access' },
  fr: { home: 'Accueil', live: 'Direct 4K', showcase: 'Catalogue', pricing: 'Tarifs', devices: 'Appareils', blog: 'Guides', cta: 'Essai 24h' },
  ar: { home: 'الرئيسية', live: 'مباريات 4K', showcase: 'المكتبة', pricing: 'الباقات', devices: 'الأجهزة', blog: 'المقالات', cta: 'اشترك الآن' },
  es: { home: 'Inicio', live: 'Directo 4K', showcase: 'Catálogo', pricing: 'Planes', devices: 'Dispositivos', blog: 'Guías', cta: 'Obtener Pase' },
  de: { home: 'Start', live: 'Live 4K', showcase: 'Katalog', pricing: 'Tarife', devices: 'Geräte', blog: 'Guides', cta: 'Jetzt testen' },
  nl: { home: 'Home', live: 'Live 4K', showcase: 'Aanbod', pricing: 'Pakketten', devices: 'Apparaten', blog: 'Gidsen', cta: 'Probeer 24u' },
  ru: { home: 'Главная', live: 'Спорт 4K', showcase: 'Каталог', pricing: 'Тарифы', devices: 'Устройства', blog: 'Блог', cta: 'Подключить' },
};

interface NavbarProps {
  currentLang: Language;
}

export default function Navbar({ currentLang }: NavbarProps) {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { openCheckout } = useCheckout();
  const labels = navLabels[currentLang] || navLabels.en;

  const homePath = currentLang === 'en' ? '/' : `/${currentLang}/home`;
  const isHomeRoute =
    location.pathname === '/' ||
    location.pathname === `/${currentLang}` ||
    location.pathname === `/${currentLang}/home`;

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (isHomeRoute) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(`${homePath}#${sectionId}`);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  const getLangSwitchPath = (targetLang: Language): string => {
    if (location.pathname === '/' || location.pathname === '/home') {
      return targetLang === 'en' ? '/' : `/${targetLang}/home`;
    }
    const langPrefixMatch = location.pathname.match(new RegExp(`^/(${validLanguages.join('|')})(?=/|$)`));
    if (langPrefixMatch) {
      if (targetLang === 'en' && (location.pathname === `/${langPrefixMatch[1]}/home` || location.pathname === `/${langPrefixMatch[1]}`)) {
        return '/';
      }
      return location.pathname.replace(new RegExp(`^/${langPrefixMatch[1]}`), `/${targetLang}`);
    }
    return targetLang === 'en' ? '/' : `/${targetLang}/home`;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to={homePath}
          onClick={() => {
            if (isHomeRoute) window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 shrink-0 group select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FF1E27] flex items-center justify-center shadow-[0_0_20px_rgba(255,30,39,0.35)] group-hover:scale-105 transition-transform">
            <Play className="w-4 h-4 text-white fill-white translate-x-[1px]" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">
            Red<span className="text-[#FF1E27]">Stream</span>
          </span>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          <Link
            to={homePath}
            onClick={() => {
              if (isHomeRoute) window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
              isHomeRoute ? 'text-white bg-white/[0.07]' : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {labels.home}
          </Link>

          <Link
            to="/matches"
            className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-2 ${
              location.pathname.startsWith('/matches')
                ? 'text-white bg-white/[0.07]'
                : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF1E27] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF1E27]" />
            </span>
            <span>{labels.live}</span>
          </Link>

          <button
            type="button"
            onClick={() => scrollToSection('showcase')}
            className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            {labels.showcase}
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            {labels.pricing}
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('downloader-codes')}
            className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            {labels.devices}
          </button>

          <Link
            to={`/${currentLang}/blog`}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
              location.pathname.includes('/blog')
                ? 'text-white bg-white/[0.07]'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {labels.blog}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangDropdownOpen(prev => !prev)}
              aria-label="Change language"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-zinc-400" />
              <span>{languageNames[currentLang].flag}</span>
              <span className="hidden sm:inline">{languageNames[currentLang].label}</span>
              <ChevronDown
                className={`w-3 h-3 text-zinc-400 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {langDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setLangDropdownOpen(false)} />
                <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-44 rounded-xl border border-white/10 bg-[#121216]/95 backdrop-blur-xl p-1.5 shadow-2xl z-40">
                  {Object.entries(languageNames).map(([key, value]) => {
                    const langKey = key as Language;
                    return (
                      <Link
                        key={key}
                        to={getLangSwitchPath(langKey)}
                        onClick={() => setLangDropdownOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors ${
                          currentLang === langKey
                            ? 'bg-[#FF1E27]/15 text-[#FF4D54] font-bold'
                            : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{value.flag}</span>
                          <span>{value.native}</span>
                        </span>
                        {currentLang === langKey && <CheckCircle2 className="w-3.5 h-3.5 text-[#FF1E27]" />}
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Primary Single CTA */}
          <button
            type="button"
            onClick={() => openCheckout({ planId: 'trial' })}
            className="hidden sm:inline-flex items-center justify-center bg-[#FF1E27] hover:bg-[#e0151e] active:scale-[0.98] text-white text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-[0_4px_16px_rgba(255,30,39,0.28)] cursor-pointer whitespace-nowrap"
          >
            {labels.cta}
          </button>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#09090c] px-4 py-4 space-y-1.5">
          <Link
            to={homePath}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-zinc-200 hover:bg-white/[0.05]"
          >
            {labels.home}
          </Link>
          <Link
            to="/matches"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-white hover:bg-white/[0.05]"
          >
            <span className="h-2 w-2 rounded-full bg-[#FF1E27]" />
            <span>{labels.live}</span>
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('showcase')}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
          >
            {labels.showcase}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
          >
            {labels.pricing}
          </button>
          <Link
            to={`/${currentLang}/blog`}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-zinc-300 hover:bg-white/[0.05]"
          >
            {labels.blog}
          </Link>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCheckout({ planId: 'trial' });
              }}
              className="w-full py-3 rounded-xl bg-[#FF1E27] text-white font-bold text-sm cursor-pointer"
            >
              {labels.cta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
