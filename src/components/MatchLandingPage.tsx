import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MATCHES_MAP, LIVE_MATCHES, MatchEvent } from '../data/liveMatches';
import { 
  Tv, 
  Wifi, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Sparkles, 
  Server, 
  Clock, 
  MessageSquare, 
  Globe2, 
  Star,
  ChevronRight,
  ArrowRight,
  Radio,
  Flame,
  Volume2,
  Calendar,
  MapPin,
  Trophy,
  PlayCircle,
  HelpCircle
} from 'lucide-react';
import DownloaderCodes from './DownloaderCodes';
import { useCheckout } from '../context/CheckoutContext';

export default function MatchLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const match: MatchEvent | undefined = slug ? MATCHES_MAP[slug] : undefined;
  const { openCheckout } = useCheckout();

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 2,
    minutes: 45,
    seconds: 30
  });

  useEffect(() => {
    if (!match) return;

    // Calculate countdown or simulate lively pre-match timer
    const targetDate = new Date(match.kickoffTime).getTime();
    
    const updateCountdown = () => {
      const now = new Date().getTime();
      let diff = targetDate - now;

      // If past date in demo, keep an exciting near-term countdown
      if (diff <= 0) {
        diff = 1000 * 60 * 60 * 3 + 1000 * 60 * 18; // 3 hours 18 mins
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [match]);

  useEffect(() => {
    if (match) {
      document.title = match.metaTitle;
      
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', match.metaDesc);

      // JSON-LD SportsEvent Schema Injection
      const schemaScriptId = 'match-schema-jsonld';
      const existingScript = document.getElementById(schemaScriptId);
      if (existingScript) existingScript.remove();

      const schemaData = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SportsEvent",
            "@id": `https://www.red-stream.store/matches/${match.slug}#event`,
            "name": match.title,
            "description": match.subheadline,
            "sport": match.sport,
            "startDate": match.kickoffTime,
            "location": {
              "@type": "Place",
              "name": match.venue,
              "address": {
                "@type": "PostalAddress",
                "addressLocality": match.city
              }
            },
            "competitor": [
              {
                "@type": "SportsTeam",
                "name": match.teamA.name
              },
              {
                "@type": "SportsTeam",
                "name": match.teamB.name
              }
            ],
            "broadcastOfEvent": {
              "@type": "BroadcastEvent",
              "name": `${match.title} 4K Live Broadcast`,
              "isLiveBroadcast": true,
              "videoFormat": "UltraHighDefinition",
              "broadcastFrequency": "60 FPS UHD"
            },
            "offers": {
              "@type": "Offer",
              "url": `https://www.red-stream.store/matches/${match.slug}`,
              "price": "1.99",
              "priceCurrency": "USD",
              "availability": "https://schema.org/InStock",
              "name": "24h VIP Match Pass",
              "description": "Instant anti-buffer 4K stream access for this live fixture."
            }
          },
          {
            "@type": "FAQPage",
            "@id": `https://www.red-stream.store/matches/${match.slug}#faq`,
            "mainEntity": match.faqs.map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          },
          {
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://www.red-stream.store/"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Live Sports & Matches",
                "item": "https://www.red-stream.store/matches"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": match.title,
                "item": `https://www.red-stream.store/matches/${match.slug}`
              }
            ]
          }
        ]
      };

      const script = document.createElement('script');
      script.id = schemaScriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schemaData);
      document.head.appendChild(script);

      return () => {
        const toClean = document.getElementById(schemaScriptId);
        if (toClean) toClean.remove();
      };
    }
  }, [match]);

  if (!match) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-extrabold text-white mb-4">Match Event Not Found</h1>
        <p className="text-gray-400 mb-8 max-w-md">The sports broadcast page you are looking for may have ended or been moved.</p>
        <Link 
          to="/matches" 
          className="bg-[#FF1E27] hover:bg-[#e0141d] text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-[#FF1E27]/20"
        >
          Browse All Live Matches
        </Link>
      </div>
    );
  }

  const whatsappMessage = encodeURIComponent(
    `Hello RedStream! I want to watch ${match.title} tonight in 4K UHD. Please send me the 24h VIP match test line before kickoff.`
  );
  const whatsappUrl = `https://wa.me/212694843943?text=${whatsappMessage}`;

  // Other matches for internal linking
  const otherMatches = LIVE_MATCHES.filter(m => m.slug !== match.slug).slice(0, 3);

  return (
    <div className="bg-[#0a0a0a] text-white min-h-screen">
      
      {/* Top Banner Alert */}
      <div className="bg-gradient-to-r from-red-950/60 via-red-900/40 to-black border-b border-red-500/20 py-2.5 px-4 text-center text-xs sm:text-sm font-medium">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF1E27]"></span>
          </span>
          <span className="text-red-300 font-bold uppercase tracking-wider text-[11px] sm:text-xs">Live 4K Match Center</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-200">Anti-Freeze 9.3 Dedicated Streams Active • Zero Lag Kickoff Pass</span>
          <a 
            href={whatsappUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#FF1E27] hover:text-white underline ml-1"
          >
            Get Line Now <ArrowRight size={12} />
          </a>
        </div>
      </div>

      {/* Hero Stadium Section */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 max-w-6xl mx-auto overflow-hidden">
        
        {/* Glow ambient background effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#FF1E27]/10 blur-[130px] rounded-full pointer-events-none -z-10" />

        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-gray-400">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to="/matches" className="hover:text-white transition-colors">Live Sports</Link>
          <ChevronRight size={12} />
          <span className="text-gray-200 font-medium truncate max-w-[200px] sm:max-w-none">{match.title}</span>
        </nav>

        {/* Competition Badge & Kickoff */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-gray-300">
            <Trophy size={14} className="text-[#FF1E27]" />
            <span>{match.competitionBadge}</span>
            <span className="text-gray-500">•</span>
            <span className="text-gray-400">{match.venue}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-gray-400 bg-[#141414] px-3 py-1.5 rounded-lg border border-white/5">
            <Clock size={13} className="text-emerald-400" />
            <span className="text-gray-300 font-semibold">{match.kickoffDisplay}</span>
          </div>
        </div>

        {/* Main H1 Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-[1.1] text-white">
          {match.headline}
        </h1>

        <p className="text-base sm:text-lg text-gray-300 leading-relaxed mb-8 max-w-4xl">
          {match.subheadline}
        </p>

        {/* Teams Clash Arena Card */}
        <div className="bg-gradient-to-b from-[#141414] to-[#0c0c0c] border border-white/10 rounded-2xl p-6 sm:p-8 mb-10 shadow-2xl relative overflow-hidden">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            
            {/* Team A */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black mb-3 border border-white/10 shadow-lg"
                style={{ backgroundColor: `${match.teamA.color}15`, color: match.teamA.color === '#FFFFFF' ? '#FF1E27' : match.teamA.color }}
              >
                {match.teamA.badgeText}
              </div>
              <span className="text-xl sm:text-2xl font-black text-white">{match.teamA.name}</span>
              <span className="text-xs text-gray-400 mt-1">{match.teamA.country}</span>
            </div>

            {/* VS & Countdown Center */}
            <div className="flex flex-col items-center justify-center py-4 border-y md:border-y-0 md:border-x border-white/10">
              <span className="text-2xl sm:text-3xl font-black text-[#FF1E27] tracking-wider mb-2">VS</span>
              
              <span className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-3 flex items-center gap-1.5">
                <Radio size={12} className="text-red-500 animate-pulse" />
                Kickoff Countdown
              </span>

              {/* Countdown Digits */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
                  <div className="text-lg sm:text-xl font-black text-white font-mono">{timeLeft.days}</div>
                  <div className="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Days</div>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
                  <div className="text-lg sm:text-xl font-black text-white font-mono">{timeLeft.hours}</div>
                  <div className="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Hours</div>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
                  <div className="text-lg sm:text-xl font-black text-white font-mono">{timeLeft.minutes}</div>
                  <div className="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Mins</div>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
                  <div className="text-lg sm:text-xl font-black text-[#FF1E27] font-mono">{timeLeft.seconds}</div>
                  <div className="text-[9px] uppercase tracking-wider text-gray-400 font-semibold">Secs</div>
                </div>
              </div>
            </div>

            {/* Team B */}
            <div className="flex flex-col items-center md:items-end text-center md:text-right">
              <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black mb-3 border border-white/10 shadow-lg"
                style={{ backgroundColor: `${match.teamB.color}15`, color: match.teamB.color }}
              >
                {match.teamB.badgeText}
              </div>
              <span className="text-xl sm:text-2xl font-black text-white">{match.teamB.name}</span>
              <span className="text-xs text-gray-400 mt-1">{match.teamB.country}</span>
            </div>

          </div>

          {/* Live Server Specs Metric Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-gray-400 mb-0.5">Stream Quality</div>
              <div className="text-sm font-extrabold text-emerald-400 flex items-center justify-center gap-1">
                <CheckCircle2 size={13} /> 4K UHD 60FPS
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-gray-400 mb-0.5">Satellite Latency</div>
              <div className="text-sm font-extrabold text-white">Direct &lt; 4s Delay</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-gray-400 mb-0.5">Anti-Buffer Engine</div>
              <div className="text-sm font-extrabold text-emerald-400">Anti-Freeze 9.3 Active</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-gray-400 mb-0.5">Bitrate</div>
              <div className="text-sm font-extrabold text-white">{match.bitrate}</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center">
            <button
              type="button"
              onClick={() => openCheckout({ planId: 'trial', contextNote: match.title })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FF1E27] hover:bg-[#e0151e] text-white font-extrabold px-8 py-4 rounded-xl text-base transition-all shadow-[0_0_25px_rgba(255,30,39,0.35)] hover:scale-[1.02] cursor-pointer"
            >
              <PlayCircle size={18} />
              <span>Get Instant 24h Match Pass</span>
            </button>

            <a
              href="#channels"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold px-6 py-4 rounded-xl text-base transition-all cursor-pointer"
            >
              <Tv size={18} className="text-[#FF1E27]" />
              <span>View 4K Channels List</span>
            </a>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            ⚡ Instant activation in less than 2 minutes. Compatible with Smart TV, Firestick, TiviMate & Android.
          </p>

        </div>

      </section>

      {/* Broadcasting Channels Matrix Section */}
      <section id="channels" className="py-12 px-4 sm:px-6 max-w-6xl mx-auto border-t border-white/5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF1E27] uppercase tracking-wider mb-2">
              <Flame size={14} /> Official Live Feeds Included
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Where to Watch {match.title}
            </h2>
          </div>
          <p className="text-sm text-gray-400 max-w-md">
            All these premium sports channels are pre-configured on RedStream with 4K resolution and multi-language commentary.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {match.broadcasters.map((ch, idx) => (
            <div 
              key={idx} 
              className="bg-[#141414] border border-white/10 rounded-xl p-5 hover:border-[#FF1E27]/40 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs px-2.5 py-1 rounded bg-[#FF1E27]/10 text-[#FF1E27] font-bold border border-[#FF1E27]/20">
                  {ch.resolution}
                </span>
                <span className="text-xs text-gray-400 font-medium">
                  {ch.country}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-white group-hover:text-[#FF1E27] transition-colors mb-2">
                {ch.name}
              </h3>

              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Volume2 size={13} className="text-gray-500" />
                <span>Audio: {ch.audioLanguages.join(', ')}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison: RedStream vs Laggy Free Web Streams */}
        <div className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8">
          <h3 className="text-xl font-bold text-white mb-6 text-center">
            Why Watch This Match on RedStream vs Free Pirated Web Links?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-red-950/20 border border-red-900/30 rounded-xl p-5">
              <div className="text-red-400 font-bold text-sm mb-3 flex items-center gap-2">
                <span>❌ Free Laggy Internet Links</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-400">
                <li>• Freezes every 30 seconds during intense moments and goals.</li>
                <li>• Blurry 720p or 480p pixelated feed with endless audio desync.</li>
                <li>• Annoying betting popups, intrusive ads, and malware risks.</li>
                <li>• 90 to 120 seconds delay (friends spoil goals before you see them).</li>
              </ul>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-5">
              <div className="text-emerald-400 font-bold text-sm mb-3 flex items-center gap-2">
                <CheckCircle2 size={16} /> <span>RedStream™ Dedicated 4K Pass</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-200">
                <li>• 100% Guaranteed zero buffering with Anti-Freeze 9.3 engine.</li>
                <li>• Genuine 4K UHD & 60 FPS crystal-clear stadium picture.</li>
                <li>• 100% Ad-free broadcast with pure Dolby surround crowd audio.</li>
                <li>• Ultra-low 4-second latency from satellite (no spoilers).</li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* Downloader Codes Component Reused */}
      <DownloaderCodes />

      {/* Match FAQ Section */}
      <section className="py-12 px-4 sm:px-6 max-w-4xl mx-auto border-t border-white/5">
        <div className="text-center mb-8">
          <span className="text-xs font-bold text-[#FF1E27] uppercase tracking-wider">Questions & Answers</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {match.faqs.map((faq, idx) => (
            <div key={idx} className="bg-[#141414] border border-white/10 rounded-xl p-5">
              <h3 className="text-base font-bold text-white mb-2 flex items-start gap-2.5">
                <HelpCircle size={18} className="text-[#FF1E27] shrink-0 mt-0.5" />
                <span>{faq.question}</span>
              </h3>
              <p className="text-sm text-gray-300 pl-7 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Other Upcoming High-Profile Matches */}
      {otherMatches.length > 0 && (
        <section className="py-12 px-4 sm:px-6 max-w-6xl mx-auto border-t border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-white">
              Other Big Matches Coming Up in 4K
            </h2>
            <Link 
              to="/matches" 
              className="text-sm font-bold text-[#FF1E27] hover:underline flex items-center gap-1"
            >
              All Matches <ChevronRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherMatches.map((m) => (
              <Link 
                key={m.id}
                to={`/matches/${m.slug}`}
                className="bg-[#141414] border border-white/10 hover:border-[#FF1E27]/50 rounded-xl p-5 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                    <span className="font-semibold text-gray-300">{m.competitionBadge}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">4K 60FPS</span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#FF1E27] transition-colors mb-2">
                    {m.title}
                  </h3>
                  <p className="text-xs text-gray-400 line-clamp-2">
                    {m.subheadline}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs font-bold text-gray-300 group-hover:text-white">
                  <span>{m.kickoffDisplay}</span>
                  <span className="text-[#FF1E27] group-hover:translate-x-1 transition-transform">Watch &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Sticky CTA for Mobile */}
      <div className="sticky bottom-0 z-30 bg-[#0c0c0c]/95 border-t border-white/10 p-3.5 backdrop-blur-md sm:hidden">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-black font-extrabold py-3 rounded-xl text-sm shadow-lg shadow-emerald-500/20"
        >
          <MessageSquare size={16} className="fill-black" />
          <span>Get 24h Pass For This Match</span>
        </a>
      </div>

    </div>
  );
}
