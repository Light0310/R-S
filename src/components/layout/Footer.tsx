import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../translations';

interface FooterProps {
  currentLang: Language;
}

export default function Footer({ currentLang }: FooterProps) {
  const t = translations[currentLang] || translations.en;
  const homePath = currentLang === 'en' ? '/' : `/${currentLang}/home`;

  return (
    <footer className="bg-[#050507] border-t border-white/[0.08] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        {/* Top Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/[0.08]">
          {/* Brand Summary */}
          <div className="md:col-span-1 space-y-4">
            <Link to={homePath} className="inline-flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#FF1E27] flex items-center justify-center">
                <Play className="w-3.5 h-3.5 text-white fill-white translate-x-[1px]" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                Red<span className="text-[#FF1E27]">Stream</span>
              </span>
            </Link>
            <p className="text-xs text-zinc-400 leading-relaxed">{t.footerDesc}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {['WhatsApp Direct', '24/7 Setup', 'Anti-Freeze 9.0', '4K 60FPS'].map(badge => (
                <span
                  key={badge}
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-300"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">Platform</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link to={homePath} className="hover:text-white transition-colors">
                  {t.navHome}
                </Link>
              </li>
              <li>
                <Link to="/matches" className="hover:text-white transition-colors">
                  Live 4K Sports Hub
                </Link>
              </li>
              <li>
                <Link to={`/${currentLang}/blog`} className="hover:text-white transition-colors">
                  {t.navBlog} &amp; Tutorials
                </Link>
              </li>
              <li>
                <Link to="/sitemap" className="hover:text-white transition-colors">
                  HTML Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Regional Servers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">Regional Hubs</h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-zinc-400">
              <li><Link to="/iptv-france" className="hover:text-white transition-colors">🇫🇷 France</Link></li>
              <li><Link to="/iptv-uk" className="hover:text-white transition-colors">🇬🇧 UK</Link></li>
              <li><Link to="/iptv-espana" className="hover:text-white transition-colors">🇪🇸 España</Link></li>
              <li><Link to="/iptv-germany" className="hover:text-white transition-colors">🇩🇪 Germany</Link></li>
              <li><Link to="/iptv-belgique" className="hover:text-white transition-colors">🇧🇪 Belgique</Link></li>
              <li><Link to="/iptv-suisse" className="hover:text-white transition-colors">🇨🇭 Suisse</Link></li>
              <li><Link to="/iptv-netherlands" className="hover:text-white transition-colors">🇳🇱 Nederland</Link></li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">Support &amp; Legal</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <a
                  href="https://wa.me/212694843943"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  24/7 WhatsApp Support
                </a>
              </li>
              <li><a href="/privacy.html" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/terms.html" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="/refund.html" className="hover:text-white transition-colors">Refund Policy</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p className="flex items-center gap-3">
            <span>&copy; 2026 RedStream™. {t.footerRights}</span>
            <Link
              to="/admin"
              className="text-zinc-800 hover:text-zinc-500 transition-colors select-none"
              aria-label="Admin Dashboard"
              title="Admin"
            >
              •
            </Link>
          </p>
          <p className="max-w-2xl text-center md:text-end leading-relaxed">
            Disclaimer: RedStream™ does not host, upload, or broadcast any media files. We provide technical setup and server configuration assistance for compatible media players.
          </p>
        </div>
      </div>
    </footer>
  );
}
