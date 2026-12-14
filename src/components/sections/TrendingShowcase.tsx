import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Film, X, CheckCircle2 } from 'lucide-react';
import { useCheckout } from '../../context/CheckoutContext';

interface MediaArtworkItem {
  title: string;
  genre: string;
  badge: string;
  quality: '4K UHD' | '1080p HDR';
  category: 'movies' | 'series' | 'classics';
  poster: string;
}

const CATALOG_ITEMS: MediaArtworkItem[] = [
  { title: 'Past Lives', genre: 'Romance / Drama', badge: 'Top Rated', quality: '4K UHD', category: 'movies', poster: '/1000148213-streaming-france.webp' },
  { title: 'Shogun', genre: 'History / Drama', badge: 'Critics Choice', quality: '4K UHD', category: 'series', poster: '/1000148219-streaming-france.webp' },
  { title: 'Killers of the Flower Moon', genre: 'Crime / Drama', badge: 'Oscar Nominee', quality: '4K UHD', category: 'movies', poster: '/1000148230-streaming-france.webp' },
  { title: 'Dune', genre: 'Sci-Fi / Epic', badge: 'Blockbuster', quality: '4K UHD', category: 'movies', poster: '/1000148220-streaming-france.webp' },
  { title: 'Alien: Romulus', genre: 'Sci-Fi / Thriller', badge: 'Cinema Hit', quality: '4K UHD', category: 'movies', poster: '/1000148215-streaming-france.webp' },
  { title: 'Road House', genre: 'Action / Thriller', badge: 'Action Hit', quality: '4K UHD', category: 'movies', poster: '/1000148217-streaming-france.webp' },
  { title: 'Poor Things', genre: 'Sci-Fi / Comedy', badge: 'Award Winner', quality: '4K UHD', category: 'movies', poster: '/1000148223-streaming-france.webp' },
  { title: '3 Body Problem', genre: 'Sci-Fi / Epic', badge: 'Netflix Hit', quality: '4K UHD', category: 'series', poster: '/1000148222-streaming-france.webp' },
  { title: 'Breaking Bad', genre: 'Crime / Thriller', badge: 'All-Time Best', quality: '4K UHD', category: 'classics', poster: '/1000148214-streaming-france.webp' },
  { title: 'The Bear', genre: 'Comedy / Drama', badge: 'Critics Choice', quality: '4K UHD', category: 'series', poster: '/1000148224-streaming-france.webp' },
  { title: 'Succession', genre: 'Drama / Corporate', badge: 'HBO Original', quality: '4K UHD', category: 'series', poster: '/1000148216-streaming-france.webp' },
  { title: 'The Gentlemen', genre: 'Action / Comedy', badge: 'Guy Ritchie', quality: '4K UHD', category: 'series', poster: '/1000148221-streaming-france.webp' },
  { title: 'Saltburn', genre: 'Thriller / Drama', badge: 'Must Watch', quality: '4K UHD', category: 'movies', poster: '/1000148233-streaming-france.webp' },
  { title: 'Inception', genre: 'Sci-Fi / Action', badge: 'Classic', quality: '4K UHD', category: 'classics', poster: '/1000148232-streaming-france.webp' },
  { title: 'Masters of the Air', genre: 'War / History', badge: 'Full Series', quality: '4K UHD', category: 'series', poster: '/1000148225-streaming-france.webp' },
  { title: 'The Holdovers', genre: 'Comedy / Drama', badge: 'Oscar Winner', quality: '4K UHD', category: 'movies', poster: '/1000148228-streaming-france.webp' },
  { title: 'Ghostbusters: Frozen Empire', genre: 'Comedy / Fantasy', badge: 'Family Hit', quality: '1080p HDR', category: 'movies', poster: '/1000148218-streaming-france.webp' },
  { title: 'La Sociedad de la Nieve', genre: 'Survival / Adventure', badge: 'Top Stream', quality: '1080p HDR', category: 'movies', poster: '/1000148231-streaming-france.webp' },
  { title: 'The Last Airbender', genre: 'Action / Fantasy', badge: 'Netflix Hit', quality: '4K UHD', category: 'series', poster: '/1000148227-streaming-france.webp' },
  { title: 'Damsel', genre: 'Fantasy / Adventure', badge: 'Trending', quality: '4K UHD', category: 'movies', poster: '/1000148196-streaming-france.webp' },
  { title: 'Shaitaan', genre: 'Horror / Thriller', badge: 'Trending', quality: '1080p HDR', category: 'movies', poster: '/1000148226-streaming-france.webp' },
  { title: '20 Days in Mariupol', genre: 'Documentary', badge: 'Awarded', quality: '1080p HDR', category: 'movies', poster: '/1000148229-streaming-france.webp' },
  { title: 'The Shawshank Redemption', genre: 'Drama / Classic', badge: 'IMDb #1', quality: '1080p HDR', category: 'classics', poster: '/1000148211-streaming-france.webp' },
  { title: 'Fight Club', genre: 'Drama / Thriller', badge: 'Cult Classic', quality: '1080p HDR', category: 'classics', poster: '/1000148209-streaming-france.webp' },
  { title: 'Joker', genre: 'Drama / Crime', badge: 'Masterpiece', quality: '4K UHD', category: 'classics', poster: '/1000148212-streaming-france.webp' },
  { title: 'The Dark Knight', genre: 'Action / Crime', badge: 'Best Hero', quality: '4K UHD', category: 'classics', poster: '/1000148210-streaming-france.webp' },
];

interface TrendingShowcaseProps {
  title?: string;
  subtitle?: string;
}

export default function TrendingShowcase({
  title = 'Cinema & Series Grid',
  subtitle = '60,000+ movies and full box sets in 4K HDR with multi-language audio and subtitles.',
}: TrendingShowcaseProps) {
  const [filter, setFilter] = useState<'all' | 'movies' | 'series' | 'classics'>('all');
  const [selectedItem, setSelectedItem] = useState<MediaArtworkItem | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { openCheckout } = useCheckout();

  const items = filter === 'all' ? CATALOG_ITEMS : CATALOG_ITEMS.filter(item => item.category === filter);

  const scrollRail = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.75);
    el.scrollBy({ left: dir === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  return (
    <section id="showcase" className="py-20 bg-[#060608] border-t border-white/[0.06] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Row Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF4D54] mb-2">
              <Film className="w-3.5 h-3.5" />
              <span>On-Demand Library</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">{title}</h2>
            <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-2xl">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Titles' },
                { id: 'movies', label: 'Movies' },
                { id: 'series', label: 'Series' },
                { id: 'classics', label: 'Classics' },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-black'
                    : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1] hover:text-white border border-white/[0.08]'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <div className="hidden sm:flex items-center gap-1.5 ms-2">
              <button
                type="button"
                onClick={() => scrollRail('prev')}
                aria-label="Scroll catalog left"
                className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#FF1E27] border border-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail('next')}
                aria-label="Scroll catalog right"
                className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#FF1E27] border border-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Netflix / Apple TV+ Poster Rail */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-3"
        >
          {items.map(item => (
            <button
              key={item.title}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group relative flex-none w-[46%] sm:w-[30%] md:w-[22%] lg:w-[17.5%] aspect-[2/3] rounded-2xl overflow-hidden bg-[#121217] border border-white/[0.08] hover:border-[#FF1E27]/60 transition-all duration-300 snap-start text-start cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF1E27]"
            >
              <img
                src={item.poster}
                alt={`${item.title} (${item.quality}) - Available on RedStream`}
                loading="lazy"
                width={240}
                height={360}
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Top Tag */}
              <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1 pointer-events-none">
                <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white border border-white/10">
                  {item.badge}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#FF1E27] text-[9px] font-extrabold text-white">
                  {item.quality === '4K UHD' ? '4K' : 'HD'}
                </span>
              </div>

              {/* Always-Readable Bottom Scrim */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent pt-12 pb-3 px-3">
                <h3 className="text-sm font-bold text-white leading-tight line-clamp-1 group-hover:text-[#FF4D54] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{item.genre}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Spotlight Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#111116] border border-white/10 overflow-hidden shadow-2xl grid grid-cols-1 sm:grid-cols-5"
            onClick={e => e.stopPropagation()}
          >
            <div className="sm:col-span-2 aspect-[2/3] bg-black">
              <img
                src={selectedItem.poster}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-3 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF1E27]/15 border border-[#FF1E27]/30 text-[#FF4D54] text-[10px] font-bold uppercase tracking-wider">
                    {selectedItem.badge} • {selectedItem.quality}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Close spotlight"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-2xl font-black text-white mt-3">{selectedItem.title}</h3>
                <p className="text-xs text-zinc-400 mt-1">{selectedItem.genre}</p>

                <ul className="mt-5 space-y-2 text-xs text-zinc-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Included in all RedStream 4K VOD packages</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Multi-language audio &amp; subtitles (EN, FR, AR, ES, DE)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Instant streaming on Smart TV, Firestick &amp; Apple TV</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    const titleName = selectedItem.title;
                    setSelectedItem(null);
                    openCheckout({ planId: 'trial', contextNote: `VOD Spotlight: ${titleName}` });
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FF1E27] hover:bg-[#e0151e] text-white font-bold text-sm transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Watch in 4K — Start Instant Pass</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
