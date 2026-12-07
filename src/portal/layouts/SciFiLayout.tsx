import { FC, useState, useEffect, useMemo } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import { PayPalFooterDonation } from '../components/donations/PayPalFooterDonation';
import {
  shouldShowChristmasEffects,
  getChristmasEffectsPreference,
  CHRISTMAS_PREFERENCE_EVENT,
  CHRISTMAS_PREFERENCE_STORAGE_KEY,
} from '../utils/seasonalTheme';
import './SciFiLayout.scss';

const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
const defaultFavicon = `${base}/favicon.png`;

export const SciFiLayout: FC = () => {
  const [brandLogo, setBrandLogo] = useState<string>(defaultFavicon);
  const [imgError, setImgError] = useState<boolean>(false);
  const location = useLocation();
  const isChristmasSeason = useMemo(() => shouldShowChristmasEffects(), []);
  const [christmasEffectsEnabled, setChristmasEffectsEnabled] = useState<boolean>(() =>
    getChristmasEffectsPreference(),
  );

  useEffect(() => {
    const handlePreferenceChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (typeof customEvent.detail === 'boolean') {
        setChristmasEffectsEnabled(customEvent.detail);
      } else {
        setChristmasEffectsEnabled(getChristmasEffectsPreference());
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CHRISTMAS_PREFERENCE_STORAGE_KEY) {
        setChristmasEffectsEnabled(getChristmasEffectsPreference());
      }
    };
    window.addEventListener(CHRISTMAS_PREFERENCE_EVENT, handlePreferenceChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CHRISTMAS_PREFERENCE_EVENT, handlePreferenceChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const isMainPage =
    location.pathname === '/' || location.pathname === '/campaigns' || location.pathname === '';
  const showChristmasFooter = isChristmasSeason && isMainPage && christmasEffectsEnabled;

  // Sync dynamic favicon from Firebase RTDB (best-effort, non-blocking)
  useEffect(() => {
    const faviconRef = ref(db, 'system/branding/favicon');
    const unsubscribe = onValue(
      faviconRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data && (data.base64 || data.url)) {
          const iconHref = data.base64 || data.url;
          setBrandLogo(iconHref);
          setImgError(false);
          const iconLinks = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
          iconLinks.forEach((link) => {
            link.href = iconHref;
          });
        }
      },
      () => {
        // Fallback silently to static default icons if offline
      },
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className={`scifi-portal-shell fantasy-theme ${showChristmasFooter ? 'christmas-portal-active' : ''}`}>
      {/* Medieval Fantasy Top Navigation Bar */}
      <header className="scifi-topbar fantasy-topbar">
        <div className="topbar-inner">
          <Link to="/campaigns" className="brand-mark" title="Papustanes en Mazmorras">
            {!imgError ? (
              <img
                src={brandLogo}
                alt="Papustanes en Mazmorras"
                className="brand-torch-emblem"
                onError={() => setImgError(true)}
              />
            ) : (
              <i className="fas fa-dice-d20 brand-torch-emblem-fallback" />
            )}
            <span className="brand-title-main">PAPUSTANES EN MAZMORRAS</span>
          </Link>

          <div className="topbar-actions">
            <PayPalFooterDonation
              triggerPlacement="topbar"
              communityName="Papustanes en Mazmorras"
              label="Invitar un Café"
              sublabel="Apoya el servidor Foundry VTT & mantenimiento"
              suggestedAmount="$20 MXN"
              minAmount={20}
              hideKofi={true}
            />
            <a
              href="http://practically-marine.tun.ply.gg:61342"
              target="_blank"
              rel="noreferrer"
              className="btn-vtt-quick"
              title="Abrir mesa virtual en el servidor Foundry VTT"
            >
              <i className="fas fa-dice-d20 vtt-fantasy-icon" />
              <span>Foundry VTT</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Viewport Stage */}
      <div className="scifi-main-stage">
        <Outlet />
      </div>

      {/* Medieval Fantasy Global Footer */}
      <footer className={`scifi-footer fantasy-footer ${showChristmasFooter ? 'christmas-footer-active' : ''}`}>
        {showChristmasFooter && (
          <div className="footer-snowdrift" aria-hidden="true">
            <svg
              viewBox="0 0 1440 44"
              preserveAspectRatio="none"
              className="footer-snowdrift-svg"
            >
              <defs>
                <linearGradient id="footerSnowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.92" />
                  <stop offset="65%" stopColor="#e0f2fe" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.08" />
                </linearGradient>
              </defs>
              <path
                d="M0,22 C110,4 220,32 340,18 C470,4 580,28 720,16 C860,4 980,30 1120,14 C1260,0 1360,24 1440,14 L1440,44 L0,44 Z"
                fill="url(#footerSnowGrad)"
                opacity="0.45"
              />
              <path
                d="M0,28 C140,12 280,36 420,24 C560,12 700,34 850,22 C1000,10 1160,34 1310,20 C1375,14 1415,22 1440,24 L1440,44 L0,44 Z"
                fill="url(#footerSnowGrad)"
                opacity="0.75"
              />
            </svg>
          </div>
        )}
        <div className="footer-inner">
          <div className="footer-bottom">
            <span>© 2020-2026 PAPUSTANES EN MAZMORRAS</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
