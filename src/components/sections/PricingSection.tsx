import { useState } from 'react';
import { Check, ShieldCheck, Zap, Lock, Sparkles, Monitor } from 'lucide-react';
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

const DEFAULT_COPY: PricingCopy = {
  eyebrow: 'Transparent Plans',
  title: 'Choose Your RedStream Pass',
  subtitle: 'Zero hidden fees or long-term lock-ins. Activate instantly via WhatsApp.',
  step1: 'Select Plan',
  step2: 'Confirm on WhatsApp',
  step3: 'Stream in 4K',
  singleScreen: '1 Screen',
  dualScreen: '2 Screens',
  popularTag: 'Best Value',
  orderBtn: 'Get Instant Access',
  trialBannerTitle: 'Want to test stream speed before committing?',
  trialBannerDesc: 'Try full 4K live sports and 20,000+ channels with our 24-Hour VIP Test Pass.',
  trialBtn: 'Get 24h Trial',
  plans: {
    m1Name: '1 Month',
    m1Desc: 'Flexible monthly access with full 4K library and live sports.',
    m6Name: '6 Months',
    m6Desc: 'Ideal for following the full football, UFC, and Formula 1 season.',
    m12Name: '12 Months VIP',
    m12Desc: 'Complete annual 4K pass — save over 65% compared to monthly.',
  },
  features: {
    channels: '20,000+ Live Global Channels',
    vod: '60,000+ Movies & Series (VOD)',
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
}

export default function PricingSection({
  copy,
  currencySymbol = '€',
  currencyCode = 'EUR',
  contextNote,
}: PricingSectionProps) {
  const [devices, setDevices] = useState<1 | 2>(1);
  const { openCheckout } = useCheckout();
  const c: PricingCopy = {
    ...DEFAULT_COPY,
    ...copy,
    plans: { ...DEFAULT_COPY.plans, ...copy?.plans },
    features: { ...DEFAULT_COPY.features, ...copy?.features },
  };

  const handleSelectPlan = (planId: PlanId) => {
    openCheckout({ planId, devices, currencySymbol, currencyCode, contextNote });
  };

  const cards = [
    {
      id: 'plan-1month',
      planId: '1month' as PlanId,
      name: c.plans.m1Name,
      price: devices === 1 ? 12 : 19,
      period: '/mo',
      perMonth: devices === 1 ? '12.00' : '19.00',
      desc: c.plans.m1Desc,
      popular: false,
      features: [c.features.channels, c.features.vod, c.features.quality],
    },
    {
      id: 'plan-12months',
      planId: '12months' as PlanId,
      name: c.plans.m12Name,
      price: devices === 1 ? 49 : 79,
      oldPrice: devices === 1 ? 79 : 129,
      period: '/yr',
      perMonth: devices === 1 ? '4.08' : '6.58',
      desc: c.plans.m12Desc,
      popular: true,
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
      price: devices === 1 ? 39 : 59,
      period: '/6mo',
      perMonth: devices === 1 ? '6.50' : '9.83',
      desc: c.plans.m6Desc,
      popular: false,
      features: [c.features.channels, c.features.vod, c.features.quality, c.features.antifreeze],
    },
  ];

  return (
    <section id="pricing" className="py-20 sm:py-24 bg-[#07070a] border-t border-white/[0.06] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          {c.eyebrow && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF4D54] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{c.eyebrow}</span>
            </span>
          )}
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">{c.title}</h2>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">{c.subtitle}</p>
        </div>

        {/* 3-Step Onboarding Strip + Screen Toggle */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto mb-12 bg-[#0e0e13] border border-white/[0.08] rounded-2xl p-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-6 text-xs font-semibold text-zinc-300 flex-wrap justify-center">
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-white/10 text-white font-bold flex items-center justify-center text-[11px]">
                1
              </span>
              {c.step1}
            </span>
            <span className="text-zinc-600">→</span>
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-white/10 text-white font-bold flex items-center justify-center text-[11px]">
                2
              </span>
              {c.step2}
            </span>
            <span className="text-zinc-600">→</span>
            <span className="flex items-center gap-2 text-white">
              <span className="w-6 h-6 rounded-full bg-[#FF1E27] text-white font-bold flex items-center justify-center text-[11px]">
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

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {cards.map(card => (
            <div
              key={card.id}
              id={card.id}
              className={`relative rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                card.popular
                  ? 'bg-gradient-to-b from-[#1a0a0d] via-[#111116] to-[#0a0a0e] border-2 border-[#FF1E27] shadow-[0_20px_60px_rgba(255,30,39,0.2)] lg:-translate-y-2'
                  : 'bg-[#0e0e13] border border-white/[0.08] hover:border-white/20'
              }`}
            >
              {card.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FF1E27] text-white text-[11px] font-extrabold uppercase tracking-widest px-3.5 py-1 rounded-full shadow-lg whitespace-nowrap">
                  {c.popularTag}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-extrabold text-white">{card.name}</h3>
                  <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/[0.05] text-zinc-300">
                    {devices === 1 ? c.singleScreen : c.dualScreen}
                  </span>
                </div>

                <div className="mb-2 flex items-baseline gap-2">
                  {card.oldPrice && (
                    <span className="text-base text-zinc-500 line-through tabular-nums">
                      {currencySymbol}
                      {card.oldPrice.toFixed(2)}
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
                  <span className="text-xs font-medium text-zinc-400">{card.period}</span>
                </div>

                <div className="text-xs text-zinc-400 font-medium tabular-nums mb-4">
                  {currencySymbol}
                  {card.perMonth} / month equivalent
                </div>

                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed pb-6 border-b border-white/[0.08]">
                  {card.desc}
                </p>

                <ul className="py-6 space-y-3 text-sm text-zinc-200">
                  {card.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          i >= 3 ? 'text-emerald-400' : 'text-[#FF1E27]'
                        }`}
                      />
                      <span className="text-xs sm:text-sm text-zinc-300">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(card.planId)}
                className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm transition-all active:scale-[0.98] cursor-pointer ${
                  card.popular
                    ? 'bg-[#FF1E27] hover:bg-[#e0151e] text-white shadow-[0_8px_24px_rgba(255,30,39,0.35)]'
                    : 'bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/10'
                }`}
              >
                {c.orderBtn}
              </button>
            </div>
          ))}
        </div>

        {/* 24h Trial Spotlight Banner */}
        <div
          id="plan-trial"
          className="max-w-4xl mx-auto mt-10 rounded-2xl bg-[#101015] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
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
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-10 text-xs font-mono uppercase tracking-wider text-zinc-400">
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
