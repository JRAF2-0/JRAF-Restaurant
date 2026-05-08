import { useEffect, useState } from 'react';
import { languages, t } from '../i18n.js';
import JrafLogo from './JrafLogo.jsx';

export default function WelcomeScreen({ onStart }) {
  const [step, setStep] = useState('tap');
  const [lang, setLang] = useState('en');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const handleTap = () => setStep('orderType');
  const handleSelectType = (type) => onStart({ orderType: type, lang });

  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900 text-white">
      {/* Decorative glows */}
      <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />

      {/* Top bar */}
      <div className="relative flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-3">
          <JrafLogo size={42} className="ring-2 ring-accent/50" />
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-white">
              JRAF
            </p>
            <p className="text-[11px] text-ink-400">Self-Order Kiosk</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-medium text-ink-200">
              {t(lang, 'online')}
            </span>
          </span>
          <span className="text-ink-600">|</span>
          <span className="tnum">{time}</span>
        </div>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-6">
        {step === 'tap' && (
          <button
            onClick={handleTap}
            className="group relative z-10 flex flex-col items-center text-center transition active:scale-[0.98]"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              {t(lang, 'welcome')}
            </p>
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
              {t(lang, 'headline1')} <br />
              <span className="text-accent">{t(lang, 'headline2')}</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-ink-200 sm:text-lg">
              {t(lang, 'sub')}
            </p>

            <div className="mt-12 flex flex-col items-center">
              <div className="relative">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />
                <span className="relative flex h-32 w-32 items-center justify-center rounded-full bg-accent shadow-[0_0_60px_rgba(220,38,38,0.5)] transition group-hover:bg-accent-dark sm:h-40 sm:w-40">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-white"
                  >
                    <path
                      d="M9 11V6a3 3 0 0 1 6 0v5m-9 1h12l-1 9H7L6 12z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <p className="mt-6 font-display text-2xl font-extrabold tracking-tight">
                {t(lang, 'tapStart')}
              </p>
              <p className="mt-1 text-sm text-ink-400">{t(lang, 'tapHint')}</p>
            </div>
          </button>
        )}

        {step === 'orderType' && (
          <div className="relative z-10 w-full max-w-3xl animate-fade-in text-center">
            {/* Language picker */}
            <div className="mb-10 flex flex-col items-center">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-ink-400">
                {t(lang, 'chooseLanguage')}
              </p>
              <div className="inline-flex rounded-full bg-white/5 p-1 ring-1 ring-white/10 backdrop-blur">
                {languages.map((l) => {
                  const active = lang === l.code;
                  return (
                    <button
                      key={l.code}
                      onClick={() => setLang(l.code)}
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                        active
                          ? 'bg-accent text-white shadow-pop'
                          : 'text-ink-200 hover:text-white'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-7 items-center justify-center rounded text-[9px] font-bold tracking-wider ${
                          active
                            ? 'bg-white text-accent'
                            : 'bg-white/10 text-ink-200'
                        }`}
                      >
                        {l.flag}
                      </span>
                      {l.label}
                    </button>
                  );
                })}
              </div>
              {lang === 'en' && (
                <p className="mt-2.5 text-[11px] text-ink-400">
                  Default · tap any option to continue
                </p>
              )}
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              {t(lang, 'step1')}
            </p>
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              {t(lang, 'chooseDining')}
            </h2>
            <p className="mt-3 text-base text-ink-200">
              {t(lang, 'chooseDiningSub')}
            </p>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <OrderTypeCard
                icon="dine-in"
                title={t(lang, 'dineIn')}
                subtitle={t(lang, 'dineInSub')}
                onClick={() => handleSelectType('dine-in')}
              />
              <OrderTypeCard
                icon="takeout"
                title={t(lang, 'takeOut')}
                subtitle={t(lang, 'takeOutSub')}
                onClick={() => handleSelectType('takeout')}
              />
            </div>

            <button
              onClick={() => setStep('tap')}
              className="mt-8 text-sm font-medium text-ink-400 underline-offset-4 hover:text-white hover:underline"
            >
              {t(lang, 'back')}
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative px-6 pb-6 text-center text-[11px] text-ink-400 sm:px-10">
        {t(lang, 'needHelp')}
      </div>
    </div>
  );
}

function OrderTypeCard({ icon, title, subtitle, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-center gap-4 rounded-2xl bg-white/5 p-8 text-left ring-1 ring-white/10 backdrop-blur transition hover:-translate-y-1 hover:bg-white/10 hover:ring-accent active:scale-[0.99]"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-accent/15 ring-1 ring-accent/30 transition group-hover:bg-accent group-hover:ring-accent">
        {icon === 'dine-in' ? (
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="text-accent transition group-hover:text-white"
            strokeWidth="1.6"
          >
            <path
              d="M7 21V11M7 11c0-3 0-6 0-7m0 7c-2 0-3-1-3-3V4m6 0v4c0 2-1 3-3 3m10 10v-9m0 0c2.5 0 4-2 4-5V4l-4 5v3z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="text-accent transition group-hover:text-white"
            strokeWidth="1.6"
          >
            <path
              d="M5 9h14l-1 11H6L5 9zm2 0V6a5 5 0 0 1 10 0v3M9 13v4m6-4v4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <div className="text-center">
        <p className="font-display text-2xl font-extrabold text-white">
          {title}
        </p>
        <p className="mt-0.5 text-sm text-ink-400">{subtitle}</p>
      </div>
    </button>
  );
}
