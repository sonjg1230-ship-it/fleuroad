import { useEffect, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ChevronRight,
  Instagram,
  MessageCircle,
  MessageSquareHeart,
  X,
} from 'lucide-react';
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
  const [collapsed, setCollapsed] = useState(false);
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
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="상담 및 SNS 채널 펼치기"
          className="pointer-events-auto animate-float-gentle min-h-[44px] px-3.5 py-2.5 rounded-full bg-wood hover:bg-wood-dark text-white shadow-xl border border-white/15 inline-flex items-center gap-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
        >
          <MessageSquareHeart className="w-4 h-4 text-taupe shrink-0" />
          <span>상담 · SNS</span>
          <ChevronRight className="w-3.5 h-3.5 -rotate-90 text-white/75" />
        </button>
      ) : (
        <div className="pointer-events-auto animate-float-gentle bg-cream/92 backdrop-blur-md border border-taupe rounded-2xl shadow-xl p-1.5 sm:p-2 flex flex-col gap-1 sm:gap-1.5 w-[60px] md:w-[138px]">
          {/* Header / Collapse control */}
          <div className="flex items-center justify-between px-1 pb-1 border-b border-taupe/60">
            <span className="text-[10px] md:text-[11px] font-semibold text-sage tracking-tight truncate">
              빠른 문의
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="떠있는 채널 바 접기"
              className="w-6 h-6 rounded-md text-charcoal/55 hover:text-wood hover:bg-sand flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Floating Channel Links */}
          <nav
            aria-label="빠른 상담 채널 링크"
            className="flex flex-col gap-1 sm:gap-1.5"
          >
            {CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={channel.ariaLabel}
                className="group flex flex-col md:flex-row items-center md:justify-start gap-1 md:gap-2.5 px-1 md:px-2.5 py-1.5 md:py-2 rounded-xl hover:bg-sand/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
              >
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105 ${channel.badgeClass}`}
                >
                  {channel.renderIcon()}
                </span>
                <span className="md:hidden text-[10px] font-semibold text-wood leading-none whitespace-nowrap">
                  {channel.shortLabel}
                </span>
                <span className="hidden md:inline text-xs font-semibold text-wood group-hover:text-wood-dark whitespace-nowrap">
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
              className="mt-0.5 pt-1.5 border-t border-taupe/60 w-full min-h-[32px] rounded-b-xl text-charcoal/70 hover:text-wood text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span className="hidden md:inline">맨 위로</span>
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
