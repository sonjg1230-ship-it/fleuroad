import { useEffect, useState } from 'react';
import { ArrowUp, BookOpen, Instagram, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../data/fleuroadData';

interface ChannelItem {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  ariaLabel: string;
  badgeClass: string;
  renderIcon: () => React.ReactNode;
}

const CHANNELS: ChannelItem[] = [
  {
    id: 'kakao',
    label: '카톡상담',
    shortLabel: '카톡',
    href: STORE_INFO.kakaoUrl,
    ariaLabel: '카카오톡 상담 채널 열기 (새 창)',
    badgeClass: 'bg-[#FEE500] text-[#191919]',
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <path d="M12 3C6.48 3 2 6.48 2 10.77c0 2.74 1.82 5.15 4.56 6.53l-.96 3.55c-.08.3.26.54.52.37l4.23-2.8c.54.07 1.09.11 1.65.11 5.52 0 10-3.48 10-7.76C22 6.48 17.52 3 12 3z" />
      </svg>
    ),
  },
  {
    id: 'naver-talk',
    label: '네이버톡톡',
    shortLabel: '톡톡',
    href: STORE_INFO.naverTalkUrl,
    ariaLabel: '네이버 톡톡 상담 열기 (새 창)',
    badgeClass: 'bg-[#03C75A] text-white',
    renderIcon: () => <MessageCircle className="w-4 h-4" />,
  },
  {
    id: 'instagram',
    label: '인스타',
    shortLabel: '인스타',
    href: STORE_INFO.instagramUrl,
    ariaLabel: '플레로드 인스타그램 바로가기 (새 창)',
    badgeClass: 'bg-[#E1306C] text-white',
    renderIcon: () => <Instagram className="w-4 h-4" />,
  },
  {
    id: 'blog',
    label: '블로그',
    shortLabel: '블로그',
    href: STORE_INFO.naverBlogUrl,
    ariaLabel: '플레로드 네이버 블로그 바로가기 (새 창)',
    badgeClass: 'bg-wood text-white',
    renderIcon: () => <BookOpen className="w-4 h-4" />,
  },
];

export function FloatingChannels() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="플레로드 실시간 상담 및 SNS 채널"
      className="fixed right-2.5 sm:right-5 lg:right-7 bottom-[4.75rem] md:bottom-7 z-40 flex flex-col items-end gap-2 pointer-events-none"
    >
      <div className="pointer-events-auto animate-float-gentle flex flex-col items-center md:items-stretch gap-1.5 sm:gap-2">
        {/* 4 Floating Channel Links */}
        <nav
          aria-label="빠른 상담 채널 링크"
          className="flex flex-col gap-1.5 sm:gap-2"
        >
          {CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={channel.ariaLabel}
              className="group flex flex-col md:flex-row items-center md:justify-start gap-1 md:gap-2 px-1 py-0.5 rounded-xl active:scale-[0.97] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
            >
              <span
                className={`w-9 h-9 md:w-8 md:h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 ${channel.badgeClass}`}
              >
                {channel.renderIcon()}
              </span>
              <span className="md:hidden text-[10px] font-bold text-wood leading-none whitespace-nowrap [text-shadow:0_1px_3px_rgba(250,249,246,0.95),0_0_6px_rgba(250,249,246,0.95)]">
                {channel.shortLabel}
              </span>
              <span className="hidden md:inline text-xs font-bold text-wood group-hover:text-wood-dark whitespace-nowrap [text-shadow:0_1px_3px_rgba(250,249,246,0.95),0_0_6px_rgba(250,249,246,0.95)]">
                {channel.label}
              </span>
            </a>
          ))}
        </nav>

        {/* Scroll to Top */}
        {showScrollTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="페이지 맨 위로 이동"
            className="mt-0.5 w-9 h-9 md:w-auto md:h-auto md:px-2.5 md:py-1.5 rounded-full bg-cream/90 hover:bg-cream border border-taupe shadow-md text-wood text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="hidden md:inline">맨 위로</span>
          </button>
        )}
      </div>
    </aside>
  );
}
