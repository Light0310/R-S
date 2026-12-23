import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUp, CreditCard } from 'lucide-react';
import { Language } from '../types';
import { useCheckout } from '../context/CheckoutContext';

interface FloatingActionHubProps {
  currentLang?: string;
}

interface FloatingPackCopy {
  desktopLabel: string;
  mobileLabel: string;
  payBadge: string;
}

const FLOATING_COPY: Record<Language, FloatingPackCopy> = {
  en: { desktopLabel: 'View Packs (from €4.08/mo)', mobileLabel: 'View Packs', payBadge: 'Pay' },
  fr: { desktopLabel: 'Voir les Packs (dès 4,08€/m)', mobileLabel: 'Voir les Packs', payBadge: 'Paiement' },
  ar: { desktopLabel: 'عرض الباقات (بدءاً من 4.08€)', mobileLabel: 'عرض الباقات', payBadge: 'الدفع' },
  es: { desktopLabel: 'Ver Packs (desde 4,08€/m)', mobileLabel: 'Ver Packs', payBadge: 'Pagar' },
  de: { desktopLabel: 'Pakete (ab 4,08€/Monat)', mobileLabel: 'Pakete', payBadge: 'Zahlen' },
  nl: { desktopLabel: 'Bekijk Pakketten (€4,08/m)', mobileLabel: 'Pakketten', payBadge: 'Betalen' },
  ru: { desktopLabel: 'Выбрать тариф (от 4.08€)', mobileLabel: 'Тарифы', payBadge: 'Оплата' },
};

export default function FloatingActionHub({ currentLang }: FloatingActionHubProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentLang: ctxLang } = useCheckout();
  const activeLang = ((currentLang || ctxLang || 'en') as Language);
  const copy = FLOATING_COPY[activeLang] || FLOATING_COPY.en;

  const [scrolledEnough, setScrolledEnough] = useState(false);
  const [hasPricingOnPage, setHasPricingOnPage] = useState(false);
  const [pricingInView, setPricingInView] = useState(false);
  const [pricingDirection, setPricingDirection] = useState<'up' | 'down' | 'navigate'>('down');

  const isMatchDetailPage = /^\/matches\/[^/]+/.test(location.pathname);

  useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const syncPricingState = () => {
      const pricingEl = document.getElementById('pricing');
      const exists = Boolean(pricingEl);
      setHasPricingOnPage(exists);
      setScrolledEnough(window.scrollY > 140);

      if (pricingEl) {
        const rect = pricingEl.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 80;
        setPricingInView(inView);
        setPricingDirection(rect.bottom <= 80 ? 'up' : 'down');
      } else {
        setPricingInView(false);
        setPricingDirection('navigate');
      }
    };

    const timer = setTimeout(() => {
      syncPricingState();
      const pricingEl = document.getElementById('pricing');
      if (pricingEl && typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          entries => {
            const entry = entries[0];
            if (entry) {
              setPricingInView(entry.isIntersecting);
              setPricingDirection(entry.boundingClientRect.bottom <= 80 ? 'up' : 'down');
            }
          },
          { threshold: 0.12 }
        );
        observer.observe(pricingEl);
      }
    }, 100);

    window.addEventListener('scroll', syncPricingState, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', syncPricingState);
      observer?.disconnect();
    };
  }, [location.pathname]);

  const handleGoToPacks = () => {
    const pricingEl = document.getElementById('pricing');
    if (pricingEl) {
      pricingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const homePath = activeLang === 'en' ? '/' : `/${activeLang}/home`;
    navigate(`${homePath}#pricing`);
  };

  // Smart Contextual Message Based on Exact Page Route
  const getContextualWhatsAppText = () => {
    const path = location.pathname.toLowerCase();

    if (path.includes('iptv-france')) {
      return 'Bonjour RedStream ! Je suis en France et je souhaite choisir un Pack 4K (12 Mois 49€, 6 Mois 39€ ou 1 Mois 12€).';
    }
    if (path.includes('iptv-uk')) {
      return 'Hello RedStream! I am located in the UK and would like to activate a 4K subscription pack.';
    }
    if (path.includes('iptv-belgique')) {
      return 'Bonjour RedStream ! Je souhaite commander un Pack 4K pour la Belgique.';
    }
    if (path.includes('iptv-suisse')) {
      return 'Bonjour RedStream ! Je souhaite activer un Pack 4K pour la Suisse.';
    }
    if (path.includes('iptv-espana')) {
      return '¡Hola RedStream! Estoy en España y quiero activar un Pack IPTV 4K.';
    }
    if (path.includes('iptv-germany')) {
      return 'Hallo RedStream! Ich möchte ein 4K IPTV Paket für Deutschland bestellen.';
    }
    if (path.includes('iptv-netherlands')) {
      return 'Hallo RedStream! Ik wil graag een 4K IPTV pakket voor Nederland bestellen.';
    }
    if (path.includes('tivimate') || path.includes('firestick')) {
      return 'Hello RedStream! I read your Firestick & TiviMate guide and want to choose a 4K subscription pack.';
    }
    if (activeLang === 'fr') {
      return 'Bonjour RedStream ! Je souhaite choisir un Pack 4K (12 Mois VIP 49€, 6 Mois 39€ ou 1 Mois 12€) et procéder au paiement.';
    }
    if (activeLang === 'ar') {
      return 'مرحباً RedStream! أود اختيار إحدى باقات 4K وإتمام الاشتراك.';
    }

    return 'Hello RedStream! I am on your website and would like to select a 4K pack (12 Months VIP, 6 Months, or 1 Month).';
  };

  const whatsappUrl = `https://wa.me/212694843943?text=${encodeURIComponent(getContextualWhatsAppText())}`;
  const showPacksScrollBtn = !pricingInView && (scrolledEnough || !hasPricingOnPage);

  return (
    <aside
      aria-label="Quick Packs & Payment Navigation"
      className={`fixed right-3 sm:right-5 z-50 flex items-center gap-2.5 max-w-[calc(100vw-24px)] ${
        isMatchDetailPage ? 'bottom-20 sm:bottom-5' : 'bottom-4 sm:bottom-5'
      }`}
    >
      {/* Floating Scroll-to-Packs Payment Pill */}
      <button
        type="button"
        id="floating-packs-scroll-btn"
        onClick={handleGoToPacks}
        aria-hidden={!showPacksScrollBtn}
        tabIndex={showPacksScrollBtn ? 0 : -1}
        className={`inline-flex items-center gap-2 rounded-full bg-[#FF1E27] hover:bg-[#e0151e] active:scale-[0.97] text-white border border-white/20 py-2.5 px-3.5 sm:px-4 shadow-[0_10px_28px_rgba(255,30,39,0.42)] transition-all duration-200 cursor-pointer ${
          showPacksScrollBtn
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <CreditCard className="w-4 h-4 shrink-0" />
        <span className="text-xs font-extrabold tracking-tight sm:hidden whitespace-nowrap">{copy.mobileLabel}</span>
        <span className="text-xs font-extrabold tracking-tight hidden sm:inline whitespace-nowrap tabular-nums">
          {copy.desktopLabel}
        </span>
        <span className="inline-flex items-center gap-1 bg-black/25 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          <span>{copy.payBadge}</span>
          {pricingDirection === 'up' ? (
            <ArrowUp className="w-3 h-3" />
          ) : pricingDirection === 'down' ? (
            <ArrowDown className="w-3 h-3" />
          ) : (
            <ArrowRight className="w-3 h-3 rtl:rotate-180" />
          )}
        </span>
      </button>

      {/* Primary Floating WhatsApp Pulse Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        id="floating-whatsapp-btn"
        aria-label="Direct Human WhatsApp Activation"
        className="relative shrink-0 flex items-center justify-center w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-[0_6px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_8px_30px_rgba(37,211,102,0.65)] transition-all transform hover:scale-105 active:scale-95"
      >
        <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-25 pointer-events-none" />
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 sm:w-7 sm:h-7 fill-white relative z-10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2.039c-5.5 0-9.961 4.461-9.961 9.961 0 1.758.469 3.477 1.348 4.984L2 22l5.168-1.348c1.469.824 3.141 1.258 4.832 1.258 5.5 0 9.961-4.461 9.961-9.961 0-5.5-4.461-9.961-9.961-9.961zm5.352 14.336c-.234.664-1.359 1.277-1.875 1.359-.492.078-1.125.109-3.563-.898-2.93-1.211-4.797-4.203-4.938-4.391-.141-.188-1.18-1.57-1.18-2.992 0-1.422.742-2.125 1.008-2.406.266-.281.578-.352.766-.352.188 0 .375.008.539.016.172.008.406-.063.633.484.234.547.742 1.828.813 1.969.07.141.117.305.023.492-.094.188-.141.305-.281.469-.141.164-.297.352-.422.484-.141.141-.297.297-.125.594.172.297.766 1.266 1.641 2.047 1.133 1.008 2.086 1.32 2.383 1.461.297.141.469.117.641-.07.172-.188.742-.867.945-1.164.203-.297.406-.25.68-.148.273.094 1.734.82 2.031.969.297.148.492.219.563.344.07.125.07.727-.164 1.391z" />
        </svg>
      </a>
    </aside>
  );
}
