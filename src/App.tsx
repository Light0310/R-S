/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate, useParams, Outlet } from 'react-router-dom';
import { Language } from './types';
import { CheckoutProvider, useCheckout } from './context/CheckoutContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CheckoutModal from './components/CheckoutModal';

// Eager Home for fast initial render
import Home from './components/Home';

// Lazy routes
const SecretSeoAdmin = lazy(() => import('./pages/SecretSeoAdmin'));
const HtmlSitemap = lazy(() => import('./pages/HtmlSitemap'));
const BlogListRoute = lazy(() => import('./pages/BlogRoutes').then(m => ({ default: m.BlogListRoute })));
const BlogPostRoute = lazy(() => import('./pages/BlogRoutes').then(m => ({ default: m.BlogPostRoute })));
const GeoLandingPage = lazy(() => import('./components/GeoLandingPage'));
const LiveSportsHub = lazy(() => import('./pages/LiveSportsHub'));
const MatchLandingPage = lazy(() => import('./components/MatchLandingPage'));
const FloatingActionHub = lazy(() => import('./components/FloatingActionHub'));
const SocialProofWidget = lazy(() => import('./components/SocialProofWidget'));

import { COUNTRIES_DATA } from './data/geoCountries';

const validLanguages: Language[] = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'];
const geoCountrySlugs = Object.keys(COUNTRIES_DATA);

function CatchAllRedirect() {
  const { lang } = useParams<{ lang: string }>();
  if (lang && !validLanguages.includes(lang as Language)) {
    return <Navigate to="/" replace />;
  }
  return <Navigate to={`/${lang || 'en'}/home`} replace />;
}

function ValidLangOutlet() {
  const { lang } = useParams<{ lang: string }>();
  if (!lang || !validLanguages.includes(lang as Language)) {
    return <Navigate to="/" replace />;
  }
  return (
    <LangManager>
      <MainLayout />
    </LangManager>
  );
}

function MainLayout() {
  const { lang } = useParams<{ lang: string }>();
  const currentLang = (validLanguages.includes(lang as Language) ? lang : 'en') as Language;

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <Navbar currentLang={currentLang} />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer currentLang={currentLang} />
    </div>
  );
}

function HomeRoute() {
  const { lang } = useParams<{ lang: string }>();
  const currentLang = (validLanguages.includes(lang as Language) ? lang : 'en') as Language;
  const navigate = useNavigate();

  const changeLanguage = (newLang: Language) => {
    navigate(newLang === 'en' ? '/' : `/${newLang}/home`);
  };

  return <Home currentLang={currentLang} onChangeLanguage={changeLanguage} onNavigate={path => navigate(path)} />;
}

function LangManager({ children }: { children: React.ReactNode }) {
  const { lang } = useParams<{ lang: string }>();
  const currentLang = (validLanguages.includes(lang as Language) ? lang : 'en') as Language;
  const location = useLocation();
  const { setCurrentLang } = useCheckout();

  useEffect(() => {
    setCurrentLang(currentLang);
  }, [currentLang, setCurrentLang]);

  useEffect(() => {
    const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = currentLang;

    document.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(el => el.remove());

    const baseUrl = 'https://www.red-stream.store';
    let normalizedPath = location.pathname;
    if (normalizedPath === '/en/home' || normalizedPath === '/en' || normalizedPath === '/en/') {
      normalizedPath = '/';
    } else if (normalizedPath.endsWith('/') && normalizedPath.length > 1) {
      normalizedPath = normalizedPath.slice(0, -1);
    }

    const canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    canonicalLink.setAttribute('href', `${baseUrl}${normalizedPath}`);
    document.head.appendChild(canonicalLink);

    let ogUrlTag = document.querySelector('meta[property="og:url"]');
    if (!ogUrlTag) {
      ogUrlTag = document.createElement('meta');
      ogUrlTag.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlTag);
    }
    ogUrlTag.setAttribute('content', `${baseUrl}${normalizedPath}`);

    validLanguages.forEach(l => {
      const alternateLink = document.createElement('link');
      alternateLink.setAttribute('rel', 'alternate');
      alternateLink.setAttribute('hreflang', l);

      let newPath = '';
      if (normalizedPath === '/') {
        newPath = l === 'en' ? '/' : `/${l}/home`;
      } else {
        newPath = location.pathname.replace(/^\/[^\/]+/, `/${l}`);
      }

      alternateLink.setAttribute('href', `${baseUrl}${newPath}`);
      document.head.appendChild(alternateLink);
    });

    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    const xDefaultPath = normalizedPath === '/' ? '/' : location.pathname.replace(/^\/[^\/]+/, '/en');
    xDefault.setAttribute('href', `${baseUrl}${xDefaultPath}`);
    document.head.appendChild(xDefault);
  }, [currentLang, location.pathname]);

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden w-full max-w-[100vw]">
      <div className="flex-1 flex flex-col">{children}</div>

      <Suspense fallback={null}>
        <SocialProofWidget />
        <FloatingActionHub currentLang={currentLang} />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <CheckoutProvider>
      <div className="bg-[#060608] min-h-screen text-white font-sans selection:bg-[#FF1E27] selection:text-white overflow-x-hidden w-full max-w-[100vw]">
        <Routes>
          {/* Standalone Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                <SecretSeoAdmin />
              </Suspense>
            }
          />
          <Route path="/secret-seo-admin" element={<Navigate to="/admin" replace />} />

          {/* Root Home Route using unified Navbar & Footer */}
          <Route
            path="/"
            element={
              <LangManager>
                <MainLayout />
              </LangManager>
            }
          >
            <Route index element={<HomeRoute />} />
          </Route>

          {/* Regional Country Portals (registered before /:lang so /iptv-france never matches /:lang) */}
          <Route
            element={
              <LangManager>
                <MainLayout />
              </LangManager>
            }
          >
            {geoCountrySlugs.map(slug => (
              <Route
                key={slug}
                path={`/iptv-${slug}`}
                element={
                  <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                    <GeoLandingPage countrySlug={slug} />
                  </Suspense>
                }
              />
            ))}
            <Route
              path="/iptv-:country"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <GeoLandingPage />
                </Suspense>
              }
            />
          </Route>

          {/* Localized Routes */}
          <Route path="/:lang" element={<ValidLangOutlet />}>
            <Route index element={<CatchAllRedirect />} />
            <Route path="home" element={<HomeRoute />} />
            <Route
              path="blog"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <BlogListRoute />
                </Suspense>
              }
            />
            <Route
              path="blog/:slug"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <BlogPostRoute />
                </Suspense>
              }
            />
            <Route path="*" element={<CatchAllRedirect />} />
          </Route>

          {/* Live Sports & Match Broadcasts */}
          <Route
            element={
              <LangManager>
                <MainLayout />
              </LangManager>
            }
          >
            <Route
              path="/matches"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <LiveSportsHub />
                </Suspense>
              }
            />
            <Route path="/live-sports" element={<Navigate to="/matches" replace />} />
            <Route
              path="/matches/:slug"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <MatchLandingPage />
                </Suspense>
              }
            />
            <Route path="/watch/:slug" element={<Navigate to="/matches" replace />} />
          </Route>

          {/* HTML Sitemap */}
          <Route
            element={
              <LangManager>
                <MainLayout />
              </LangManager>
            }
          >
            <Route
              path="/sitemap"
              element={
                <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
                  <HtmlSitemap />
                </Suspense>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global WhatsApp Checkout Modal */}
        <CheckoutModal />
      </div>
    </CheckoutProvider>
  );
}
