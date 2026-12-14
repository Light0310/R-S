import { useEffect, useState } from 'react';
import { X, MessageCircle, ShieldCheck, Zap, Tv } from 'lucide-react';
import { PlanId, useCheckout } from '../context/CheckoutContext';

interface PlanConfig {
  id: PlanId;
  label: string;
  durationLabel: string;
  priceSingle: number;
  priceDual: number;
  badge?: string;
}

const PLANS: PlanConfig[] = [
  { id: 'trial', label: '24h Pass', durationLabel: '24 Hours Test', priceSingle: 1.99, priceDual: 2.99 },
  { id: '1month', label: '1 Month', durationLabel: '1 Month', priceSingle: 12.0, priceDual: 19.0 },
  { id: '6months', label: '6 Months', durationLabel: '6 Months', priceSingle: 39.0, priceDual: 59.0 },
  { id: '12months', label: '12 Months', durationLabel: '12 Months', priceSingle: 49.0, priceDual: 79.0, badge: 'Best Value' },
];

const DEVICES = ['Smart TV (Samsung/LG)', 'Amazon Firestick', 'Android / Google TV', 'Apple TV / iOS', 'PC / Mac / MAG'] as const;

export default function CheckoutModal() {
  const { isOpen, options, closeCheckout } = useCheckout();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(options.planId || '12months');
  const [devices, setDevices] = useState<1 | 2>(options.devices || 1);
  const [selectedDevice, setSelectedDevice] = useState<string>(DEVICES[0]);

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

  const activePlan = PLANS.find(p => p.id === selectedPlan) || PLANS[3];
  const price = devices === 2 ? activePlan.priceDual : activePlan.priceSingle;
  const formattedPrice = price.toFixed(2);

  const whatsappBaseText = `Hello RedStream! I want to activate the ${activePlan.durationLabel} plan (${devices} ${devices === 1 ? 'Screen' : 'Screens'} - ${currencySymbol}${formattedPrice}) for ${selectedDevice}.${options.contextNote ? ` (${options.contextNote})` : ''}`;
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
              Instant 4K Pass Activation
            </h2>
            <p className="text-xs text-zinc-400">Delivered via WhatsApp within 5–10 minutes • 24/7 Setup</p>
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
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              1. Select Subscription Period
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLANS.map(plan => {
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
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                2. Simultaneous Screens
              </label>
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
                    {count} {count === 1 ? 'Device' : 'Devices'}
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
                <span>3. Primary Device</span>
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
              <div className="text-xs text-zinc-400">Selected Package</div>
              <div className="text-sm font-bold text-white">
                {activePlan.durationLabel} • {devices} {devices === 1 ? 'Screen' : 'Screens'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-400">Total</div>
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
            <span>Complete Order via WhatsApp</span>
          </a>

          <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#FF1E27]" /> 5-Min Activation
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Anti-Freeze 9.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
