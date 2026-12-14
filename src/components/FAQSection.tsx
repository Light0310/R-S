import { useState } from 'react';
import { ChevronDown, HelpCircle, Shield, Zap, Tv, Play, Activity, Smartphone } from 'lucide-react';
import { Language } from '../types';
import { faqTranslations } from '../data/faqItems';

interface FAQSectionProps {
  currentLang: Language;
}

export default function FAQSection({ currentLang }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const t = faqTranslations[currentLang] || faqTranslations.en;
  const isRtl = currentLang === 'ar';

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const getIcon = (index: number) => {
    switch (index) {
      case 0: return <Shield className="w-5 h-5 text-[#e50914] shrink-0" />;
      case 1: return <Zap className="w-5 h-5 text-[#e50914] shrink-0" />;
      case 2: return <Tv className="w-5 h-5 text-[#e50914] shrink-0" />;
      case 3: return <Activity className="w-5 h-5 text-[#e50914] shrink-0" />;
      case 4: return <Play className="w-5 h-5 text-[#e50914] shrink-0" />;
      default: return <Smartphone className="w-5 h-5 text-[#e50914] shrink-0" />;
    }
  };

  return (
    <section className="py-20 bg-[#08080b] border-t border-white/[0.06] relative" id="faq">
      <div className="max-w-3xl mx-auto px-4 sm:px-6" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="text-center mb-12 max-w-[650px] mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#FF1E27]/10 border border-[#FF1E27]/25 text-[#FF4D54] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Support &amp; Knowledge Base</span>
          </div>
          <h2 className="font-extrabold text-3xl md:text-4xl text-white tracking-tight mb-3">
            {t.title}
          </h2>
          <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          {t.items.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border overflow-hidden transition-all duration-200 ${
                  isOpen
                    ? 'bg-[#121218] border-[#FF1E27]/70 shadow-[0_10px_30px_rgba(255,30,39,0.12)]'
                    : 'bg-[#0e0e13] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <button
                  className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-start cursor-pointer"
                  onClick={() => toggleAccordion(index)}
                  aria-expanded={isOpen}
                  type="button"
                >
                  <div className="flex items-center gap-3.5 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-[#FF1E27]/10 border border-[#FF1E27]/25 flex items-center justify-center shrink-0">
                      {getIcon(index)}
                    </div>
                    <span className="text-white text-sm sm:text-base font-bold leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#FF1E27] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 ps-5 sm:ps-[4.5rem] text-zinc-400 text-sm leading-relaxed">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
