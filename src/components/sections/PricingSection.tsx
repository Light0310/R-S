import { useState } from 'react';
import { Check, ShieldCheck, Zap, Lock, Sparkles, Monitor, ArrowRight } from 'lucide-react';
import { Language } from '../../types';
import { useCheckout, PlanId } from '../../context/CheckoutContext';

export interface PricingCopy {
  eyebrow?: string;
  title: string;
  subtitle: string;
  step1: string;
  step2: string;
  step3: string;
  singleScreen: string;
  dualScreen: string;
  popularTag: string;
  orderBtn: string;
  trialBannerTitle: string;
  trialBannerDesc: string;
  trialBtn: string;
  monthUnit?: string;
  period1Mo?: string;
  period6Mo?: string;
  period12Mo?: string;
  savePrefix?: string;
  flexibleTag?: string;
  paymentNote?: string;
  plans: {
    m1Name: string;
    m1Desc: string;
    m6Name: string;
    m6Desc: string;
    m12Name: string;
    m12Desc: string;
  };
  features: {
    channels: string;
    vod: string;
    quality: string;
    antifreeze: string;
    support: string;
  };
}

interface PricingLocaleExtras {
  monthUnit: string;
  period1Mo: string;
  period6Mo: string;
  period12Mo: string;
  savePrefix: string;
  flexibleTag: string;
  paymentNote: string;
}

const LOCALE_EXTRAS: Record<Language, PricingLocaleExtras> = {
  en: {
    monthUnit: 'mo equivalent',
    period1Mo: '/mo',
    period6Mo: '/6mo',
    period12Mo: '/yr',
    savePrefix: 'Save',
    flexibleTag: 'Flexible Entry',
    paymentNote: 'Instant WhatsApp Payment Confirmation • Ready in 5 Minutes',
  },
  fr: {
    monthUnit: 'mois seulement',
    period1Mo: '/mois',
    period6Mo: '/6 mois',
    period12Mo: '/an',
    savePrefix: 'Économisez',
    flexibleTag: 'Sans engagement',
    paymentNote: 'Paiement & Activation Instantanée sur WhatsApp en 5 Minutes',
  },
  ar: {
    monthUnit: 'شهرياً فقط',
    period1Mo: '/شهر',
    period6Mo: '/6 أشهر',
    period12Mo: '/سنة',
    savePrefix: 'وفّر',
    flexibleTag: 'باقة مرنة',
    paymentNote: 'تأكيد الدفع والتفعيل الفوري عبر واتساب خلال 5 دقائق',
  },
  es: {
    monthUnit: 'mes equivalente',
    period1Mo: '/mes',
    period6Mo: '/6 meses',
    period12Mo: '/año',
    savePrefix: 'Ahorra',
    flexibleTag: 'Sin permanencia',
    paymentNote: 'Pago y Activación Instantánea por WhatsApp en 5 Minutos',
  },
  de: {
    monthUnit: 'Monat effektiv',
    period1Mo: '/Monat',
    period6Mo: '/6 Mon.',
    period12Mo: '/Jahr',
    savePrefix: 'Spare',
    flexibleTag: 'Flexibel',
    paymentNote: 'Sofortige Zahlung & Aktivierung per WhatsApp in 5 Minuten',
  },
  nl: {
    monthUnit: 'maand omgerekend',
    period1Mo: '/mnd',
    period6Mo: '/6 mnd',
    period12Mo: '/jaar',
    savePrefix: 'Bespaar',
    flexibleTag: 'Flexibel',
    paymentNote: 'Directe Betaling & Activatie via WhatsApp binnen 5 Minuten',
  },
  ru: {
    monthUnit: 'в месяц',
    period1Mo: '/мес',
    period6Mo: '/6 мес',
    period12Mo: '/год',
    savePrefix: 'Экономия',
    flexibleTag: 'Без обязательств',
    paymentNote: 'Быстрая оплата и активация в WhatsApp за 5 минут',
  },
};

const DEFAULT_COPY: PricingCopy = {
  eyebrow: 'Transparent Plans',
  title: 'Choose Your RedStream Pass',
  subtitle: 'All packs include 20,000+ Live Channels & 60,000+ Movies & Series (VOD) in 4K.',
  step1: 'Select Pack',
  step2: 'Proceed to Payment',
  step3: 'Stream in 4K',
  singleScreen: '1 Screen',
  dualScreen: '2 Screens',
  popularTag: 'Best Value • -66%',
  orderBtn: 'Select & Pay',
  trialBannerTitle: 'Want to test stream speed before choosing a pack?',
  trialBannerDesc: 'Try full 4K live sports and 60,000+ VOD titles with our 24-Hour VIP Test Pass.',
  trialBtn: 'Get 24h Trial',
  plans: {
    m1Name: '1 Month',
    m1Desc: 'Flexible 30-day access with full 4K VOD cinema & live sports.',
    m6Name: '6 Months',
    m6Desc: 'Best mid-term savings — full cinema, series & live sports season.',
    m12Name: '12 Months VIP',
    m12Desc: 'Complete annual 4K pass — lowest cost per month, save 66% vs monthly.',
  },
  features: {
    channels: '20,000+ Live Global Channels',
    vod: '60,000+ Movies & Series (4K VOD)',
    quality: 'Native 4K UHD & 60 FPS HDR',
    antifreeze: 'Anti-Freeze 9.0 Load Balancing',
    support: '24/7 Priority WhatsApp Setup',
  },
};

interface PricingSectionProps {
  copy?: Partial<PricingCopy>;
  currencySymbol?: string;
  currencyCode?: string;
  contextNote?: string;
  lang?: Language;
}

export default function PricingSection({
  copy,
  currencySymbol = '€',
  currencyCode = 'EUR',
  contextNote,
  lang,
}: PricingSectionProps) {
  const [devices, setDevices] = useState<1 | 2>(1);
  const { openCheckout, currentLang } = useCheckout();
  const activeLang = lang || currentLang || 'en';
  const extras = LOCALE_EXTRAS[activeLang] || LOCALE_EXTRAS.en;

  const c: PricingCopy = {
    ...DEFAULT_COPY,
    ...copy,
    plans: { ...DEFAULT_COPY.plans, ...copy?.plans },
    features: { ...DEFAULT_COPY.features, ...copy?.features },
  };

  const monthUnit = c.monthUnit || extras.monthUnit;
  const period1Mo = c.period1Mo || extras.period1Mo;
  const period6Mo = c.period6Mo || extras.period6Mo;
  const period12Mo = c.period12Mo || extras.period12Mo;
  const savePrefix = c.savePrefix || extras.savePrefix;
  const flexibleTag = c.flexibleTag || extras.flexibleTag;
  const paymentNote = c.paymentNote || extras.paymentNote;

  const handleSelectPlan = (planId: PlanId) => {
    openCheckout({ planId, devices, currencySymbol, currencyCode, contextNote });
  };

  const price1 = devices === 1 ? 12 : 19;
  const price6 = devices === 1 ? 39 : 59;
  const price12 = devices === 1 ? 49 : 79;

  const cards = [
    {
      id: 'plan-1month',
      planId: '1month' as PlanId,
      name: c.plans.m1Name,
      price: price1,
      oldPrice: null as number | null,
      discountBadge: null as string | null,
      tag: flexibleTag,
      period: period1Mo,
      perMonth: price1.toFixed(2),
      desc: c.plans.m1Desc,
      popular: false,
      orderClass: 'order-3 lg:order-1',
      features: [c.features.channels, c.features.vod, c.features.quality, c.features.antifreeze],
    },
    {
      id: 'plan-12months',
      planId: '12months' as PlanId,
      name: c.plans.m12Name,
      price: price12,
      oldPrice: price1 * 12,
      discountBadge: `${savePrefix} ${currencySymbol}${(price1 * 12 - price12).toFixed(0)} (-66%)`,
      tag: c.popularTag,
      period: period12Mo,
      perMonth: (price12 / 12).toFixed(2),
      desc: c.plans.m12Desc,
      popular: true,
      orderClass: 'order-1 lg:order-2',
      features: [
        c.features.channels,
        c.features.vod,
        c.features.quality,
        c.features.antifreeze,
        c.features.support,
      ],
    },
    {
      id: 'plan-6months',
      planId: '6months' as PlanId,
      name: c.plans.m6Name,
      price: price6,
      oldPrice: price1 * 6,
      discountBadge: `${savePrefix} ${currencySymbol}${(price1 * 6 - price6).toFixed(0)} (-46%)`,
      tag: '-46%',
      period: period6Mo,
      perMonth: (price6 / 6).toFixed(2),
      desc: c.plans.m6Desc,
      popular: false,
      orderClass: 'order-2 lg:order-3',
      features: [c.features.channels, c.features.vod, c.features.quality, c.features.antifreeze, c.features.support],
    },
  ];

  return (
    <section
      id="pricing"
      className="scroll-mt-20 py-14 sm:py-20 bg-[#07070a] border-t border-white/[0.06] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          {c.eyebrow && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF4D54] mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{c.eyebrow}</span>
            </span>
          )}
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">{c.title}</h2>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">{c.subtitle}</p>
        </div>

        {/* 3-Step Onboarding Strip + Screen Toggle */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto mb-10 bg-[#0e0e13] border border-white/[0.08] rounded-2xl p-4 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-5 text-xs font-semibold text-zinc-300 flex-wrap justify-center">
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-white/10 text-white font-bold flex items-center justify-center text-[11px] tabular-nums">
                1
              </span>
              {c.step1}
            </span>
            <span className="text-zinc-600">→</span>
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#FF1E27] text-white font-bold flex items-center justify-center text-[11px] tabular-nums">
                2
              </span>
              <span className="text-white">{c.step2}</span>
            </span>
            <span className="text-zinc-600">→</span>
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[11px] tabular-nums">
                3
              </span>
              {c.step3}
            </span>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-black/60 border border-white/10 shrink-0">
            {([1, 2] as const).map(count => (
              <button
                key={count}
                type="button"
                onClick={() => setDevices(count)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  devices === count ? 'bg-white text-black shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{count === 1 ? c.singleScreen : c.dualScreen}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Pricing Cards (Mobile shows 12m -> 6m -> 1m; Desktop highlights 12m center) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {cards.map(card => (
            <div
              key={card.id}
              id={card.id}
              className={`${card.orderClass} relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                card.popular
                  ? 'bg-gradient-to-b from-[#1a0a0d] via-[#111116] to-[#0a0a0e] border-2 border-[#FF1E27] shadow-[0_20px_60px_rgba(255,30,39,0.22)] lg:-translate-y-2'
                  : 'bg-[#0e0e13] border border-white/[0.08] hover:border-white/20'
              }`}
            >
              {card.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FF1E27] text-white text-[11px] font-extrabold uppercase tracking-widest px-4 py-1 rounded-full shadow-lg whitespace-nowrap">
                  {c.popularTag}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="text-xl font-black text-white tracking-tight">{card.name}</h3>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg tabular-nums ${
                      card.popular
                        ? 'bg-[#FF1E27]/20 text-[#FF6B70] border border-[#FF1E27]/30'
                        : card.discountBadge
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                        : 'bg-white/[0.05] text-zinc-300'
                    }`}
                  >
                    {card.tag} • {devices === 1 ? c.singleScreen : c.dualScreen}
                  </span>
                </div>

                <div className="mb-2 flex items-baseline gap-2.5 flex-wrap">
                  {card.oldPrice && (
                    <span className="text-base text-zinc-500 line-through tabular-nums">
                      {currencySymbol}
                      {card.oldPrice.toFixed(0)}
                    </span>
                  )}
                  <span
                    className={`text-4xl sm:text-5xl font-black tracking-tight tabular-nums ${
                      card.popular ? 'text-[#FF1E27]' : 'text-white'
                    }`}
                  >
                    {currencySymbol}
                    {card.price.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-zinc-400">{card.period}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="text-xs font-bold text-white bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 rounded-lg tabular-nums">
                    {currencySymbol}
                    {card.perMonth} / {monthUnit}
                  </span>
                  {card.discountBadge && (
                    <span className="text-[11px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg tabular-nums">
                      {card.discountBadge}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed pb-5 border-b border-white/[0.08]">
                  {card.desc}
                </p>

                <ul className="py-5 space-y-3 text-sm text-zinc-200">
                  {card.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          i >= 3 ? 'text-emerald-400' : 'text-[#FF1E27]'
                        }`}
                      />
                      <span className="text-xs sm:text-sm text-zinc-200">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(card.planId)}
                className={`w-full py-3.5 px-5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer tabular-nums ${
                  card.popular
                    ? 'bg-[#FF1E27] hover:bg-[#e0151e] text-white shadow-[0_10px_28px_rgba(255,30,39,0.38)]'
                    : 'bg-white/[0.08] hover:bg-white/[0.16] text-white border border-white/15'
                }`}
              >
                <span>
                  {c.orderBtn} • {currencySymbol}
                  {card.price.toFixed(0)}
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          ))}
        </div>

        {/* Payment Confirmation Banner */}
        <p className="text-center text-xs text-zinc-400 font-medium mt-6">{paymentNote}</p>

        {/* 24h Trial Spotlight Banner */}
        <div
          id="plan-trial"
          className="max-w-4xl mx-auto mt-6 rounded-2xl bg-[#101015] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="text-center sm:text-start">
            <div className="text-sm sm:text-base font-bold text-white">{c.trialBannerTitle}</div>
            <p className="text-xs text-zinc-400 mt-1">{c.trialBannerDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectPlan('trial')}
            className="shrink-0 px-5 py-3 rounded-xl bg-white text-black hover:bg-zinc-200 font-extrabold text-xs uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer tabular-nums"
          >
            {c.trialBtn} • {currencySymbol}
            {(devices === 1 ? 1.99 : 2.99).toFixed(2)}
          </button>
        </div>

        {/* Trust Signals */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-8 text-xs font-mono uppercase tracking-wider text-zinc-400">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#FF1E27]" /> Anti-Freeze 9.0
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> 99.9% Server Uptime
          </span>
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-zinc-300" /> Instant WhatsApp Activation
          </span>
        </div>
      </div>
    </section>
  );
}
