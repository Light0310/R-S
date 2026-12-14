import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Cpu, MessageSquare, ArrowRight, Tv, Wrench, HelpCircle } from 'lucide-react';
import { DEVICE_GUIDES, DEVICE_SLUGS } from '../data/deviceGuides';
import { useCheckout } from '../context/CheckoutContext';
import { BASE_ORIGIN, buildDeviceSchema } from '../utils/schemaBuilder';
import { applySeoHead } from '../utils/seoHead';
import DownloaderCodes from './DownloaderCodes';
import PricingSection from './sections/PricingSection';

export default function DeviceLandingPage({ deviceSlug }: { deviceSlug?: string }) {
  const { slug } = useParams<{ slug: string }>();
  const resolvedSlug = (deviceSlug || slug || '').toLowerCase();
  const device = resolvedSlug ? DEVICE_GUIDES[resolvedSlug] : undefined;
  const { openCheckout } = useCheckout();

  useEffect(() => {
    if (!device) return;
    applySeoHead({
      title: device.metaTitle,
      description: device.metaDesc,
      canonicalUrl: `${BASE_ORIGIN}/devices/${device.slug}`,
      ogType: 'article',
      ogImage: `${BASE_ORIGIN}/whatsapp_order_preview.png`,
      lang: 'en',
      dir: 'ltr',
      hreflangs: [{ lang: 'en', href: `${BASE_ORIGIN}/devices/${device.slug}` }],
      schemaGraph: buildDeviceSchema(device, BASE_ORIGIN),
    });
  }, [device]);

  if (!device) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 text-white">
        <h1 className="text-3xl font-bold mb-4">Device Guide Not Found</h1>
        <p className="text-zinc-400 mb-6">Explore our Firestick, Samsung, LG, and Apple TV setup guides.</p>
        <Link to="/" className="px-6 py-3 bg-[#FF1E27] text-white font-bold rounded-xl">
          Return Home
        </Link>
      </div>
    );
  }

  const otherDevices = DEVICE_SLUGS.filter(s => s !== device.slug).map(s => DEVICE_GUIDES[s]);

  return (
    <div className="w-full bg-[#060608] text-white">
      {/* Hero */}
      <section className="relative pt-14 pb-16 border-b border-white/5 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,30,39,0.14),transparent_55%)] pointer-events-none"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FF4D54] bg-[#FF1E27]/10 border border-[#FF1E27]/25 px-3 py-1.5 rounded-full mb-5">
            <Tv size={14} />
            <span>{device.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-5 max-w-4xl">
            {device.headline}
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-3xl leading-relaxed mb-8">
            {device.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                openCheckout({
                  planId: 'trial',
                  currencySymbol: '€',
                  currencyCode: 'EUR',
                  contextNote: device.name,
                })
              }
              className="px-6 py-3.5 bg-[#FF1E27] hover:bg-[#d91921] text-white font-bold rounded-xl transition-all flex items-center gap-2 text-sm sm:text-base cursor-pointer active:scale-[0.98]"
            >
              <MessageSquare size={18} />
              <span>Request 24h {device.name} Test Line</span>
              <ArrowRight size={16} />
            </button>
            <a
              href="#steps"
              className="px-6 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-sm sm:text-base transition-colors"
            >
              Jump to Setup Steps
            </a>
          </div>
        </div>
      </section>

      {/* Hardware Specs & Apps */}
      <section className="py-14 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0e0e13] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <Cpu size={22} className="text-[#FF1E27]" />
              <h2 className="text-xl font-bold">Engineering Profile ({device.osName})</h2>
            </div>
            <dl className="space-y-3">
              {device.specs.map((spec, idx) => (
                <div key={idx} className="flex justify-between gap-4 border-b border-white/5 pb-2.5 text-sm">
                  <dt className="text-zinc-400">{spec.label}</dt>
                  <dd className="text-white font-semibold text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="bg-[#0e0e13] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <Wrench size={22} className="text-[#FF1E27]" />
              <h2 className="text-xl font-bold">Verified Compatible Players</h2>
            </div>
            <div className="flex flex-wrap gap-2 mb-5">
              {device.recommendedApps.map((app, i) => (
                <span
                  key={i}
                  className="bg-white/5 border border-white/10 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  {app}
                </span>
              ))}
            </div>
            {device.downloaderCode && (
              <div className="bg-[#FF1E27]/10 border border-[#FF1E27]/25 rounded-xl p-4 text-xs text-zinc-200 mb-4">
                <strong className="text-white">Downloader Codes:</strong>{' '}
                <span className="font-mono font-bold text-[#FF4D54]">{device.downloaderCode}</span>
              </div>
            )}
            <ul className="space-y-2 text-xs text-zinc-400">
              {device.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Step-by-Step HowTo Steps */}
      <section id="steps" className="py-14 bg-[#0a0a0f] border-y border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-10">
            4-Step Setup Walkthrough
          </h2>
          <div className="space-y-4">
            {device.steps.map((step, idx) => (
              <div
                key={idx}
                id={`step-${idx + 1}`}
                className="bg-[#0e0e13] border border-white/10 rounded-2xl p-6 flex items-start gap-4"
              >
                <div className="w-8 h-8 rounded-xl bg-[#FF1E27] text-white font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">{step.name}</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DownloaderCodes />

      <PricingSection
        currencySymbol="€"
        currencyCode="EUR"
        contextNote={`${device.name} Setup`}
        copy={{
          eyebrow: 'Ready For 4K',
          title: `Plans Compatible With ${device.name}`,
          subtitle: 'Instant WhatsApp delivery with M3U, Xtream Codes, and personal setup guidance.',
        }}
      />

      {/* Device FAQs */}
      <section className="py-16 bg-[#08080b] border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF4D54] mb-3">
            <HelpCircle size={14} />
            <span>Device FAQ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
            {device.name} Questions
          </h2>
          <div className="space-y-4">
            {device.faqs.map((faq, idx) => (
              <div key={idx} className="bg-[#0e0e13] border border-white/10 rounded-xl p-5">
                <h3 className="font-bold text-sm sm:text-base text-white mb-2">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
              Other Supported Devices
            </h3>
            <div className="flex flex-wrap gap-2">
              {otherDevices.map(d => (
                <Link
                  key={d.slug}
                  to={`/devices/${d.slug}`}
                  className="text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl text-zinc-200 transition-colors"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
