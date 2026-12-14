import { Link } from 'react-router-dom';
import { LIVE_MATCHES } from '../data/liveMatches';
import { Radio, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';

const bannerCopy: Record<
  Language,
  { badge: string; title: string; highlight: string; subtitle: string; cta: string; watch: string }
> = {
  en: {
    badge: 'Live Sports 4K Match Center',
    title: 'Upcoming Big Matches in',
    highlight: 'Native 4K 60FPS',
    subtitle: 'Zero buffering on beIN Sports, Canal+, TNT Sports, and DAZN. Instant pass activation before kickoff.',
    cta: 'Full Match Schedule',
    watch: 'Stream 4K →',
  },
  fr: {
    badge: 'Centre Matchs Sport 4K',
    title: 'Grands Matchs à Venir en',
    highlight: '4K Native 60FPS',
    subtitle: 'Zéro coupure sur beIN Sports, Canal+, RMC et DAZN. Activation instantanée avant le coup d’envoi.',
    cta: 'Calendrier Complet',
    watch: 'Voir en 4K →',
  },
  ar: {
    badge: 'مركز المباريات المباشرة 4K',
    title: 'أقوى المباريات القادمة بجودة',
    highlight: '4K 60FPS أصلية',
    subtitle: 'بث بدون تقطيع عبر قنوات beIN Sports و Canal+ و DAZN مع تفعيل فوري قبل انطلاق المباراة.',
    cta: 'جدول المباريات الكامل',
    watch: 'شاهد 4K ←',
  },
  es: {
    badge: 'Centro Deportivo 4K en Vivo',
    title: 'Próximos Grandes Partidos en',
    highlight: '4K Nativo 60FPS',
    subtitle: 'Sin cortes en Movistar, DAZN, beIN Sports y TNT. Activación instantánea antes del inicio.',
    cta: 'Ver Calendario',
    watch: 'Ver en 4K →',
  },
  de: {
    badge: 'Live-Sport 4K Match Center',
    title: 'Kommende Top-Spiele in',
    highlight: 'Nativem 4K 60FPS',
    subtitle: 'Ruckelfrei auf Sky Sport, DAZN und beIN. Sofortige Aktivierung vor dem Anpfiff.',
    cta: 'Alle Spiele ansehen',
    watch: '4K Stream →',
  },
  nl: {
    badge: 'Live Sport 4K Match Center',
    title: 'Aankomende Topwedstrijden in',
    highlight: 'Native 4K 60FPS',
    subtitle: 'Zonder haperingen op ESPN, Viaplay, Ziggo en DAZN. Direct geactiveerd voor de aftrap.',
    cta: 'Volledig Schema',
    watch: 'Kijk 4K →',
  },
  ru: {
    badge: 'Спортивный Центр 4K',
    title: 'Ближайшие Топ-Матчи в',
    highlight: 'Нативном 4K 60FPS',
    subtitle: 'Без буферизации на каналах beIN Sports, Canal+, TNT и DAZN. Мгновенный запуск перед началом.',
    cta: 'Все матчи',
    watch: 'Смотреть 4K →',
  },
};

interface LiveMatchesBannerProps {
  currentLang?: Language;
}

export default function LiveMatchesBanner({ currentLang = 'en' }: LiveMatchesBannerProps) {
  const featuredMatches = LIVE_MATCHES.slice(0, 4);
  const copy = bannerCopy[currentLang] || bannerCopy.en;

  return (
    <section className="py-16 bg-[#07070a] border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF1E27]/10 border border-[#FF1E27]/25 text-[#FF4D54] text-xs font-extrabold uppercase tracking-wider mb-2">
              <Radio size={13} className="animate-pulse" />
              <span>{copy.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {copy.title} <span className="text-[#FF1E27]">{copy.highlight}</span>
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1.5 max-w-xl">{copy.subtitle}</p>
          </div>

          <Link
            to="/matches"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white bg-white/[0.06] hover:bg-[#FF1E27] px-4 py-2.5 rounded-xl border border-white/10 hover:border-[#FF1E27] transition-all shrink-0 self-start sm:self-auto"
          >
            <span>{copy.cta}</span>
            <ArrowRight size={14} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredMatches.map(match => (
            <Link
              key={match.id}
              to={`/matches/${match.slug}`}
              className="group rounded-2xl bg-[#0f0f14] border border-white/[0.08] hover:border-[#FF1E27]/50 overflow-hidden transition-all duration-300 flex flex-col justify-between"
            >
              <div className="aspect-[16/9] bg-gradient-to-br from-[#191923] via-[#0e0e14] to-[#1a090c] p-4 flex flex-col justify-between border-b border-white/[0.06] relative">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-zinc-300 truncate max-w-[140px]">
                    {match.competitionBadge}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">
                    4K 60FPS
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 my-auto px-2">
                  <div className="text-center flex-1">
                    <div className="text-base font-black text-white">{match.teamA.shortName}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{match.teamA.name}</div>
                  </div>
                  <span className="text-[10px] font-black text-[#FF4D54] px-2 py-1 rounded-md bg-[#FF1E27]/15 border border-[#FF1E27]/30">
                    VS
                  </span>
                  <div className="text-center flex-1">
                    <div className="text-base font-black text-white">{match.teamB.shortName}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{match.teamB.name}</div>
                  </div>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-[#FF4D54] transition-colors line-clamp-2 mb-2">
                    {match.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-3">
                    <Clock size={12} className="text-zinc-500 shrink-0" />
                    <span className="truncate">{match.kickoffDisplay}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-bold">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 size={12} /> Anti-Freeze
                  </span>
                  <span className="text-[#FF4D54] group-hover:translate-x-0.5 transition-transform">
                    {copy.watch}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
