import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star, ShieldCheck } from 'lucide-react';

interface TestimonialItem {
  initial: string;
  name: string;
  location: string;
  quote: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    initial: 'M',
    name: 'Marcus L.',
    location: 'United Kingdom',
    quote:
      'Unbelievable stability during live Champions League matches. 4K streams load instantly without buffering on my Firestick 4K Max.',
  },
  {
    initial: 'T',
    name: 'Thomas R.',
    location: 'France',
    quote:
      'RedStream is by far the best streaming provider I have used. Zero freezing during Ligue 1 derbies, great VOD catalog, and fast WhatsApp setup.',
  },
  {
    initial: 'A',
    name: 'Anass K.',
    location: 'Morocco',
    quote:
      'Setup on my Samsung Smart TV took under 10 minutes with support guiding every step. Crystal-clear 4K sports and international channels.',
  },
  {
    initial: 'S',
    name: 'Sarah M.',
    location: 'Canada',
    quote:
      'Tested the 24h pass first and upgraded to 12 months right away. Smooth zapping on TiviMate and zero buffering on weekend UFC cards.',
  },
];

interface TestimonialsSectionProps {
  title?: string;
  subtitle?: string;
}

export default function TestimonialsSection({
  title = 'Trusted by 375+ Active Streamers',
  subtitle = '4.9 / 5 average member satisfaction across Smart TV, Firestick, and Apple TV setups.',
}: TestimonialsSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollCards = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(300, el.clientWidth * 0.65);
    el.scrollBy({ left: dir === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  return (
    <section id="testimonials" className="py-20 bg-[#060608] border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF4D54] tabular-nums">
              Verified Reviews • 4.9 / 5 (284 Customer Ratings)
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">{title}</h2>
            <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-xl">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCards('prev')}
              aria-label="Previous testimonials"
              className="w-10 h-10 rounded-full bg-white/[0.05] hover:bg-[#FF1E27] border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCards('next')}
              aria-label="Next testimonials"
              className="w-10 h-10 rounded-full bg-white/[0.05] hover:bg-[#FF1E27] border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="grid grid-flow-col auto-cols-[88%] sm:auto-cols-[48%] lg:auto-cols-[32%] gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2"
        >
          {TESTIMONIALS.map((item, idx) => (
            <article
              key={idx}
              className="snap-start rounded-2xl bg-[#0e0e13] border border-white/[0.08] p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star key={starIdx} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">“{item.quote}”</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="w-10 h-10 rounded-full bg-[#FF1E27]/15 border border-[#FF1E27]/30 flex items-center justify-center text-sm font-extrabold text-white">
                  {item.initial}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{item.name}</div>
                  <div className="text-xs text-zinc-500">{item.location}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
