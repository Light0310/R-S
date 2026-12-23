import { useEffect, useState } from 'react';
import { X, MessageCircle, ShieldCheck, Zap, Tv } from 'lucide-react';
import { Language } from '../types';
import { PlanId, useCheckout } from '../context/CheckoutContext';

interface PlanConfig {
  id: PlanId;
  label: string;
  durationLabel: string;
  months: number;
  priceSingle: number;
  priceDual: number;
  badge?: string;
}

interface ModalCopy {
  title: string;
  subtitle: string;
  step1: string;
  step2: string;
  step3: string;
  deviceSingle: string;
  deviceDual: string;
  screenWord: string;
  screensWord: string;
  selectedPkg: string;
  totalLabel: string;
  ctaBtn: string;
  fastBadge: string;
  uptimeBadge: string;
  perMonth: string;
  labels: Record<PlanId, { label: string; durationLabel: string; badge?: string }>;
}

const MODAL_COPY: Record<Language, ModalCopy> = {
  en: {
    title: 'Instant 4K Pack Activation',
    subtitle: 'Delivered via WhatsApp within 5–10 minutes • 24/7 Support',
    step1: '1. Select Your Pack',
    step2: '2. Simultaneous Screens',
    step3: '3. Primary Device',
    deviceSingle: '1 Device',
    deviceDual: '2 Devices',
    screenWord: 'Screen',
    screensWord: 'Screens',
    selectedPkg: 'Selected Pack',
    totalLabel: 'Total',
    ctaBtn: 'Proceed to Payment on WhatsApp',
    fastBadge: '5-Min Activation',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/mo',
    labels: {
      '12months': { label: '12 Months', durationLabel: '12 Months VIP', badge: 'Best • -66%' },
      '6months': { label: '6 Months', durationLabel: '6 Months', badge: 'Save 46%' },
      '1month': { label: '1 Month', durationLabel: '1 Month' },
      trial: { label: '24h Pass', durationLabel: '24 Hours Test' },
    },
  },
  fr: {
    title: 'Activation Rapide de Votre Pack 4K',
    subtitle: 'Paiement et livraison des accès sur WhatsApp en 5–10 min • Support 24/7',
    step1: '1. Choisir votre Pack',
    step2: '2. Écrans Simultanés',
    step3: '3. Votre Appareil',
    deviceSingle: '1 Écran',
    deviceDual: '2 Écrans',
    screenWord: 'Écran',
    screensWord: 'Écrans',
    selectedPkg: 'Pack sélectionné',
    totalLabel: 'Total à payer',
    ctaBtn: 'Procéder au Paiement sur WhatsApp',
    fastBadge: 'Activation en 5 min',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/mois',
    labels: {
      '12months': { label: '12 Mois VIP', durationLabel: '12 Mois VIP', badge: 'Top • -66%' },
      '6months': { label: '6 Mois', durationLabel: '6 Mois', badge: '-46%' },
      '1month': { label: '1 Mois', durationLabel: '1 Mois' },
      trial: { label: 'Test 24h', durationLabel: 'Pass Test 24h' },
    },
  },
  ar: {
    title: 'تفعيل الباقة الفوري بجودة 4K',
    subtitle: 'الدفع واستلام البيانات عبر واتساب خلال 5-10 دقائق • دعم 24/7',
    step1: '1. اختر الباقة',
    step2: '2. عدد الشاشات',
    step3: '3. الجهاز الرئيسي',
    deviceSingle: 'جهاز واحد',
    deviceDual: 'جهازين',
    screenWord: 'شاشة',
    screensWord: 'شاشات',
    selectedPkg: 'الباقة المختارة',
    totalLabel: 'المبلغ الإجمالي',
    ctaBtn: 'إتمام الدفع عبر واتساب',
    fastBadge: 'تفعيل في 5 دقائق',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/شهر',
    labels: {
      '12months': { label: '12 شهراً', durationLabel: '12 شهراً VIP', badge: 'الأوفر • -66%' },
      '6months': { label: '6 أشهر', durationLabel: '6 أشهر', badge: '-46%' },
      '1month': { label: 'شهر واحد', durationLabel: 'شهر واحد' },
      trial: { label: 'تجربة 24 ساعة', durationLabel: 'اختبار 24 ساعة' },
    },
  },
  es: {
    title: 'Activación Instantánea de tu Pack 4K',
    subtitle: 'Pago y entrega por WhatsApp en 5–10 minutos • Soporte 24/7',
    step1: '1. Elige tu Pack',
    step2: '2. Pantallas Simultáneas',
    step3: '3. Dispositivo Principal',
    deviceSingle: '1 Pantalla',
    deviceDual: '2 Pantallas',
    screenWord: 'Pantalla',
    screensWord: 'Pantallas',
    selectedPkg: 'Pack seleccionado',
    totalLabel: 'Total',
    ctaBtn: 'Proceder al Pago en WhatsApp',
    fastBadge: 'Activación en 5 min',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/mes',
    labels: {
      '12months': { label: '12 Meses', durationLabel: '12 Meses VIP', badge: 'Mejor • -66%' },
      '6months': { label: '6 Meses', durationLabel: '6 Meses', badge: '-46%' },
      '1month': { label: '1 Mes', durationLabel: '1 Mes' },
      trial: { label: 'Prueba 24h', durationLabel: 'Prueba 24h' },
    },
  },
  de: {
    title: 'Sofortige 4K-Paket-Aktivierung',
    subtitle: 'Zahlung & Zugangsdaten per WhatsApp in 5–10 Min • 24/7 Support',
    step1: '1. Paket wählen',
    step2: '2. Gleichzeitige Geräte',
    step3: '3. Hauptgerät',
    deviceSingle: '1 Gerät',
    deviceDual: '2 Geräte',
    screenWord: 'Gerät',
    screensWord: 'Geräte',
    selectedPkg: 'Gewähltes Paket',
    totalLabel: 'Gesamt',
    ctaBtn: 'Zur Zahlung über WhatsApp',
    fastBadge: '5-Min Aktivierung',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/Monat',
    labels: {
      '12months': { label: '12 Monate', durationLabel: '12 Monate VIP', badge: 'Top • -66%' },
      '6months': { label: '6 Monate', durationLabel: '6 Monate', badge: '-46%' },
      '1month': { label: '1 Monat', durationLabel: '1 Monat' },
      trial: { label: '24h Test', durationLabel: '24h Testzugang' },
    },
  },
  nl: {
    title: 'Directe 4K Pakket Activatie',
    subtitle: 'Betaling en levering via WhatsApp binnen 5–10 minuten • 24/7 Support',
    step1: '1. Kies Uw Pakket',
    step2: '2. Gelijktijdige Schermen',
    step3: '3. Hoofdapparaat',
    deviceSingle: '1 Scherm',
    deviceDual: '2 Schermen',
    screenWord: 'Scherm',
    screensWord: 'Schermen',
    selectedPkg: 'Gekozen Pakket',
    totalLabel: 'Totaal',
    ctaBtn: 'Ga door naar Betalen via WhatsApp',
    fastBadge: '5-Min Activatie',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/mnd',
    labels: {
      '12months': { label: '12 Maanden', durationLabel: '12 Maanden VIP', badge: 'Beste • -66%' },
      '6months': { label: '6 Maanden', durationLabel: '6 Maanden', badge: '-46%' },
      '1month': { label: '1 Maand', durationLabel: '1 Maand' },
      trial: { label: '24u Test', durationLabel: '24u Testpas' },
    },
  },
  ru: {
    title: 'Мгновенная активация 4K пакета',
    subtitle: 'Оплата и получение доступа в WhatsApp за 5–10 минут • 24/7',
    step1: '1. Выберите тариф',
    step2: '2. Одновременные экраны',
    step3: '3. Основное устройство',
    deviceSingle: '1 экран',
    deviceDual: '2 экрана',
    screenWord: 'экран',
    screensWord: 'экрана',
    selectedPkg: 'Выбранный пакет',
    totalLabel: 'Итого',
    ctaBtn: 'Перейти к оплате в WhatsApp',
    fastBadge: 'Запуск за 5 мин',
    uptimeBadge: 'Anti-Freeze 9.0',
    perMonth: '/мес',
    labels: {
      '12months': { label: '12 месяцев', durationLabel: '12 месяцев VIP', badge: 'Хит • -66%' },
      '6months': { label: '6 месяцев', durationLabel: '6 месяцев', badge: '-46%' },
      '1month': { label: '1 месяц', durationLabel: '1 месяц' },
      trial: { label: 'Тест 24ч', durationLabel: 'Тест-доступ 24ч' },
    },
  },
};

const BASE_PLANS: Array<Omit<PlanConfig, 'label' | 'durationLabel' | 'badge'>> = [
  { id: '12months', months: 12, priceSingle: 49.0, priceDual: 79.0 },
  { id: '6months', months: 6, priceSingle: 39.0, priceDual: 59.0 },
  { id: '1month', months: 1, priceSingle: 12.0, priceDual: 19.0 },
  { id: 'trial', months: 0, priceSingle: 1.99, priceDual: 2.99 },
];

const DEVICES = ['Smart TV (Samsung/LG)', 'Amazon Firestick', 'Android / Google TV', 'Apple TV / iOS', 'PC / Mac / MAG'] as const;

export default function CheckoutModal() {
  const { isOpen, options, closeCheckout, currentLang } = useCheckout();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(options.planId || '12months');
  const [devices, setDevices] = useState<1 | 2>(options.devices || 1);
  const [selectedDevice, setSelectedDevice] = useState<string>(DEVICES[0]);

  const copy = MODAL_COPY[currentLang] || MODAL_COPY.en;
  const currencyCode = (options.currencyCode || 'EUR').toUpperCase();
  const currencySymbol = options.currencySymbol || (currencyCode === 'GBP' ? '£' : currencyCode === 'USD' ? '$' : '€');

  useEffect(() => {
    if (isOpen) {
      setSelectedPlan(options.planId || '12months');
      setDevices(options.devices || 1);
    }
  }, [isOpen, options.planId, options.devices]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCheckout();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCheckout]);

  if (!isOpen) return null;

  const plans: PlanConfig[] = BASE_PLANS.map(p => ({
    ...p,
    ...copy.labels[p.id],
  }));

  const activePlan = plans.find(p => p.id === selectedPlan) || plans[0];
  const price = devices === 2 ? activePlan.priceDual : activePlan.priceSingle;
  const formattedPrice = price.toFixed(2);
  const monthlyRate = activePlan.months >= 6 ? `${currencySymbol}${(price / activePlan.months).toFixed(2)}${copy.perMonth}` : null;

  const whatsappBaseText =
    currentLang === 'fr'
      ? `Bonjour RedStream ! Je veux commander le pack ${activePlan.durationLabel} (${devices} ${devices === 1 ? 'Écran' : 'Écrans'} - ${currencySymbol}${formattedPrice}) pour ${selectedDevice} et procéder au paiement.${options.contextNote ? ` (${options.contextNote})` : ''}`
      : `Hello RedStream! I want to activate the ${activePlan.durationLabel} pack (${devices} ${devices === 1 ? 'Screen' : 'Screens'} - ${currencySymbol}${formattedPrice}) for ${selectedDevice} and proceed to payment.${options.contextNote ? ` (${options.contextNote})` : ''}`;

  const whatsappUrl = `https://wa.me/212694843943?text=${encodeURIComponent(whatsappBaseText)}`;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={closeCheckout}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#101014] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-white/[0.02]">
          <div>
            <h2 id="checkout-modal-title" className="text-lg font-extrabold text-white tracking-tight">
              {copy.title}
            </h2>
            <p className="text-xs text-zinc-400">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="Close checkout"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Plan Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{copy.step1}</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {plans.map(plan => {
                const active = plan.id === selectedPlan;
                const pPrice = devices === 2 ? plan.priceDual : plan.priceSingle;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FF1E27]/15 border-[#FF1E27] text-white'
                        : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {plan.badge && (
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-[#FF4D54] mb-0.5">
                        {plan.badge}
                      </span>
                    )}
                    <div className="text-xs font-bold">{plan.label}</div>
                    <div className="text-sm font-extrabold tabular-nums mt-0.5">
                      {currencySymbol}
                      {pPrice.toFixed(2)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connections + Device */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{copy.step2}</label>
              <div className="grid grid-cols-2 gap-2">
                {([1, 2] as const).map(count => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setDevices(count)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      devices === count
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {count === 1 ? copy.deviceSingle : copy.deviceDual}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="checkout-device-select"
                className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5"
              >
                <Tv className="w-3.5 h-3.5 text-[#FF1E27]" />
                <span>{copy.step3}</span>
              </label>
              <select
                id="checkout-device-select"
                value={selectedDevice}
                onChange={e => setSelectedDevice(e.target.value)}
                className="w-full py-2 px-3 rounded-xl bg-[#18181f] border border-white/10 text-xs font-semibold text-white focus:outline-none focus:border-[#FF1E27]"
              >
                {DEVICES.map(dev => (
                  <option key={dev} value={dev}>
                    {dev}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Order Summary Box */}
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-400">{copy.selectedPkg}</div>
              <div className="text-sm font-bold text-white">
                {activePlan.durationLabel} • {devices} {devices === 1 ? copy.screenWord : copy.screensWord}
              </div>
              {monthlyRate && <div className="text-[11px] text-emerald-400 font-semibold tabular-nums mt-0.5">{monthlyRate}</div>}
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-400">{copy.totalLabel}</div>
              <div className="text-2xl font-black text-white tabular-nums">
                {currencySymbol}
                {formattedPrice}
              </div>
            </div>
          </div>

          {/* WhatsApp Primary Instant Activation */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1fba59] active:scale-[0.98] text-black font-extrabold text-sm transition-all shadow-[0_6px_24px_rgba(37,211,102,0.28)]"
          >
            <MessageCircle className="w-4 h-4 fill-black" />
            <span>{copy.ctaBtn}</span>
          </a>

          <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#FF1E27]" /> {copy.fastBadge}
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {copy.uptimeBadge}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
