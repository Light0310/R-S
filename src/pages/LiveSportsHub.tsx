import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LIVE_MATCHES, MatchEvent } from '../data/liveMatches';
import { 
  Trophy, 
  Tv, 
  Radio, 
  Clock, 
  ShieldCheck, 
  Flame, 
  CheckCircle2, 
  Search, 
  ArrowRight,
  Filter,
  Sparkles,
  Zap,
  Globe2
} from 'lucide-react';
import DownloaderCodes from '../components/DownloaderCodes';

export default function LiveSportsHub() {
  const [selectedSport, setSelectedSport] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    document.title = 'Live Sports & Match Broadcasts 4K UHD — RedStream™ IPTV';
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', 'Stream upcoming European football, UEFA Champions League, Premier League, La Liga, and UFC fights in 4K 60FPS without freezing. Live feeds on beIN, Canal+, TNT, DAZN.');

    // JSON-LD CollectionPage Schema
    const schemaScriptId = 'sports-hub-schema-jsonld';
    const existingScript = document.getElementById(schemaScriptId);
    if (existingScript) existingScript.remove();

    const schemaData = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": "https://www.red-stream.store/matches#collection",
      "name": "Live Sports 4K Match Schedule & IPTV Streams",
      "description": "Comprehensive schedule of upcoming European football derbies, Champions League, Premier League, and UFC PPV broadcasts in 4K UHD.",
      "url": "https://www.red-stream.store/matches",
      "hasPart": LIVE_MATCHES.map(match => ({
        "@type": "SportsEvent",
        "name": match.title,
        "url": `https://www.red-stream.store/matches/${match.slug}`,
        "startDate": match.kickoffTime,
        "sport": match.sport,
        "location": {
          "@type": "Place",
          "name": match.venue
        }
      }))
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
  }, []);

  const sportsList = ['All', 'Football', 'MMA'];

  const filteredMatches = LIVE_MATCHES.filter(match => {
    const matchesSport = selectedSport === 'All' || match.sport === selectedSport;
    const matchesSearch = 
      match.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.competition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.teamA.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.teamB.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSport && matchesSearch;
  });

  return (
    <div className="bg-[#0a0a0a] text-white min-h-screen">
      
      {/* Header Hero Section */}
      <section className="relative pt-12 pb-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col items-center text-center">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF1E27]/10 border border-[#FF1E27]/20 text-[#FF1E27] text-xs font-bold uppercase tracking-wider mb-4">
            <Radio size={14} className="animate-pulse" />
            <span>Dedicated 4K Sports Broadcasting Engine</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-4 text-white">
            Upcoming Big Matches in <span className="text-[#FF1E27]">4K UHD 60FPS</span>
          </h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mb-8 leading-relaxed">
            Never experience stream freeze during match-defining moments. Dedicated satellite feeds from beIN Sports, Canal+ Foot, TNT Sports, and DAZN with zero latency.
          </p>

          {/* Quick Metrics Bar */}
          <div className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#141414] border border-white/10 p-4 rounded-2xl text-center">
            <div>
              <div className="text-xs text-gray-400">Stream Uptime</div>
              <div className="text-base font-extrabold text-emerald-400">99.98% Guaranteed</div>
            </div>
            <div>
              <div className="text-xs text-gray-400">Framerate</div>
              <div className="text-base font-extrabold text-white">Native 60.0 FPS</div>
            </div>
            <div>
              <div className="text-xs text-gray-400">Broadcasters</div>
              <div className="text-base font-extrabold text-white">50+ Sports Feeds</div>
            </div>
            <div>
              <div className="text-xs text-gray-400">Anti-ISP Throttle</div>
              <div className="text-base font-extrabold text-emerald-400">Active Bypass</div>
            </div>
          </div>

        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="px-4 sm:px-6 max-w-6xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#111111] p-3 rounded-2xl border border-white/10">
          
          {/* Sports Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {sportsList.map(sport => (
              <button
                key={sport}
                onClick={() => setSelectedSport(sport)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedSport === sport
                    ? 'bg-[#FF1E27] text-white shadow-md shadow-[#FF1E27]/20'
                    : 'bg-[#181818] text-gray-300 hover:text-white hover:bg-[#202020]'
                }`}
              >
                {sport}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search team, league, or clash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#181818] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF1E27]/50"
            />
          </div>

        </div>
      </section>

      {/* Matches Grid List */}
      <section className="px-4 sm:px-6 max-w-6xl mx-auto pb-16">
        {filteredMatches.length === 0 ? (
          <div className="text-center py-16 bg-[#141414] rounded-2xl border border-white/5">
            <p className="text-gray-400 mb-2">No matches found matching your search.</p>
            <button
              onClick={() => { setSelectedSport('All'); setSearchQuery(''); }}
              className="text-[#FF1E27] text-xs font-bold hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredMatches.map(match => (
              <div 
                key={match.id}
                className="bg-gradient-to-b from-[#141414] to-[#0d0d0d] border border-white/10 hover:border-[#FF1E27]/40 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group shadow-lg"
              >
                {/* Top Details */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                      <Trophy size={13} className="text-[#FF1E27]" />
                      {match.competitionBadge}
                    </span>
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                      4K 60FPS Feeds
                    </span>
                  </div>

                  {/* Teams Clash Box */}
                  <div className="grid grid-cols-3 items-center text-center my-4 py-4 px-2 rounded-xl bg-black/40 border border-white/5">
                    <div className="flex flex-col items-center">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black mb-1 border border-white/10"
                        style={{ backgroundColor: `${match.teamA.color}15`, color: match.teamA.color === '#FFFFFF' ? '#FF1E27' : match.teamA.color }}
                      >
                        {match.teamA.badgeText}
                      </div>
                      <span className="text-sm font-bold text-white truncate max-w-[100px]">{match.teamA.name}</span>
                    </div>

                    <div className="flex flex-col items-center">
                      <span className="text-xs font-black text-[#FF1E27] px-2 py-0.5 rounded bg-[#FF1E27]/10">VS</span>
                      <span className="text-[10px] text-gray-400 mt-1">{match.sport}</span>
                    </div>

                    <div className="flex flex-col items-center">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black mb-1 border border-white/10"
                        style={{ backgroundColor: `${match.teamB.color}15`, color: match.teamB.color }}
                      >
                        {match.teamB.badgeText}
                      </div>
                      <span className="text-sm font-bold text-white truncate max-w-[100px]">{match.teamB.name}</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-white group-hover:text-[#FF1E27] transition-colors mb-2">
                    {match.title}
                  </h3>

                  <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                    {match.subheadline}
                  </p>

                  {/* Broadcasters pills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {match.broadcasters.slice(0, 3).map((b, idx) => (
                      <span key={idx} className="text-[11px] bg-white/5 border border-white/5 text-gray-300 px-2 py-0.5 rounded">
                        📺 {b.name}
                      </span>
                    ))}
                    {match.broadcasters.length > 3 && (
                      <span className="text-[11px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded">
                        +{match.broadcasters.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Meta & Link */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock size={13} className="text-gray-500" />
                    <span>{match.kickoffDisplay}</span>
                  </div>

                  <Link
                    to={`/matches/${match.slug}`}
                    className="inline-flex items-center gap-1.5 bg-[#FF1E27] hover:bg-[#e0141d] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-[#FF1E27]/20 group-hover:translate-x-0.5"
                  >
                    <span>Watch Match</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* Downloader Section */}
      <DownloaderCodes />

    </div>
  );
}
