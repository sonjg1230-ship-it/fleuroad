import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Clock, KeyRound, MapPin, Menu, X } from 'lucide-react';
import { BUSINESS_HOURS } from '../data/fleuroadData';
import type { LiveBusinessStatus } from '../utils/businessHours';

const NAV_LINKS = [
  { href: '#about', label: '브랜드 소개' },
  { href: '#services', label: '상품 · 가격' },
  { href: '#gallery', label: '포트폴리오' },
  { href: '#reservation', label: '예약하기' },
  { href: '#location', label: '오시는 길' },
];

interface NavbarProps {
  liveStatus: LiveBusinessStatus;
}

export function Navbar({ liveStatus }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);
  const hoursRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hoursOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (hoursRef.current && !hoursRef.current.contains(e.target as Node)) {
        setHoursOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHoursOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [hoursOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-cream/95 backdrop-blur-md border-b border-taupe/75">
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 md:h-[72px] flex items-center justify-between gap-2 sm:gap-3 lg:gap-8">
        {/* Brand Wordmark */}
        <a
          href="#"
          className="font-display text-xl md:text-[22px] lg:text-[26px] font-semibold tracking-[0.15em] lg:tracking-[0.22em] text-wood hover:text-wood-dark transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood rounded py-1"
        >
          FLEUROAD
        </a>

        {/* Navigation Links */}
        <nav
          aria-label="주 메뉴"
          className="hidden md:flex items-center gap-3.5 lg:gap-7 text-xs lg:text-sm font-medium text-charcoal/80"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 border-b border-transparent hover:border-wood hover:text-wood transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions: Live Business Hours + Flower Reservation CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0">
          {/* Live Business Hours Widget right next to 꽃 예약하기 (visible on mobile & desktop) */}
          <div ref={hoursRef} className="relative">
            <button
              type="button"
              aria-expanded={hoursOpen}
              aria-haspopup="dialog"
              onClick={() => {
                setHoursOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 lg:gap-2 px-3 sm:px-3.5 lg:px-4 min-h-[38px] sm:min-h-[42px] rounded-full border text-xs lg:text-[13px] font-bold tracking-tight transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                liveStatus.isOpen
                  ? 'bg-[#2F6B4E] hover:bg-[#25573F] border-[#25573F] text-white shadow-md ring-2 ring-[#2F6B4E]/20 focus-visible:ring-[#2F6B4E]'
                  : 'bg-wood-dark hover:bg-charcoal border-wood-dark text-cream shadow-sm ring-2 ring-wood/15 focus-visible:ring-wood'
              }`}
            >
              <Clock
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                  liveStatus.isOpen ? 'text-emerald-200' : 'text-taupe'
                }`}
              />
              <span className="xl:hidden">
                {liveStatus.isOpen ? '영업중' : '영업종료'}
              </span>
              <span className="hidden xl:inline">{liveStatus.compactLabel}</span>
              <span
                aria-hidden="true"
                className="hidden xl:inline text-white/40 font-normal"
              >
                |
              </span>
              <span className="hidden xl:inline tabular-nums text-white/95 font-semibold">
                {liveStatus.formattedTime}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/80 transition-transform ${
                  hoursOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {hoursOpen && (
              <div
                role="dialog"
                aria-label="실시간 영업시간 안내"
                className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-80 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl bg-cream border border-taupe shadow-xl p-4 sm:p-5 space-y-3.5 sm:space-y-4 z-50"
              >
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-taupe/70">
                  <div>
                    <p className="text-xs font-semibold text-sage">
                      실시간 매장 운영 안내
                    </p>
                    <p className="text-base font-semibold text-wood mt-0.5">
                      {liveStatus.statusTitle}
                    </p>
                    <p className="text-xs text-charcoal/75 mt-0.5 tabular-nums">
                      {liveStatus.statusDetail}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-charcoal/55">현재 시각</p>
                    <p className="text-sm font-semibold text-wood tabular-nums">
                      {liveStatus.formattedTime}
                    </p>
                  </div>
                </div>

                <ul className="space-y-1 text-xs">
                  {BUSINESS_HOURS.map((item) => {
                    const isToday = item.day === liveStatus.dayIndex;
                    return (
                      <li
                        key={item.day}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg ${
                          isToday
                            ? 'bg-sand text-wood font-semibold'
                            : 'text-charcoal/80'
                        }`}
                      >
                        <span>
                          {item.name}
                          {isToday && ' (오늘)'}
                        </span>
                        <span className="tabular-nums">{item.hoursText}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="p-3 rounded-xl bg-sage-light border border-sage/30 flex items-start gap-2 text-[11px] text-wood leading-relaxed">
                  <KeyRound className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" />
                  <span>
                    영업시간 외 방문 시에도 사전 예약을 통해 24시 무인픽업이
                    가능합니다.
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <a
                    href="#reservation"
                    onClick={() => setHoursOpen(false)}
                    className="flex-1 min-h-[40px] flex items-center justify-center rounded-xl bg-wood hover:bg-wood-dark text-white text-xs font-medium text-center transition-colors"
                  >
                    꽃 예약하기
                  </a>
                  <a
                    href="#location"
                    onClick={() => setHoursOpen(false)}
                    className="flex-1 min-h-[40px] rounded-xl bg-white hover:bg-sand border border-taupe text-wood text-xs font-medium text-center inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>오시는 길</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          <a
            href="#reservation"
            className="hidden md:inline-flex items-center justify-center px-3.5 lg:px-5 py-2 lg:py-2.5 rounded-full bg-wood hover:bg-wood-dark text-white text-xs lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood focus-visible:ring-offset-2"
          >
            꽃 예약하기
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setHoursOpen(false);
            }}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl text-wood hover:bg-sand transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="모바일 메뉴"
          className="md:hidden bg-cream border-b border-taupe px-4 sm:px-6 py-4 space-y-1.5 shadow-lg max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
        >
          <div
            className={`p-3 rounded-xl border text-xs space-y-1 mb-2 ${
              liveStatus.isOpen
                ? 'bg-sage-light border-sage/40 text-wood'
                : 'bg-sand border-taupe text-wood'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sage" />
                <span>{liveStatus.statusTitle}</span>
              </span>
              <span className="tabular-nums">{liveStatus.formattedTime}</span>
            </div>
            <p className="text-charcoal/75 tabular-nums">
              오늘({liveStatus.todaySchedule.name}) {liveStatus.todaySchedule.hoursText} ·{' '}
              {liveStatus.statusDetail}
            </p>
          </div>

          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] px-1 text-base font-medium text-charcoal hover:text-wood border-b border-taupe/40 last:border-b-0"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <a
              href="#reservation"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-full min-h-[46px] rounded-xl bg-wood text-white text-center text-sm font-medium"
            >
              꽃 예약하기
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
