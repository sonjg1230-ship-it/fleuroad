import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Info,
  Instagram,
  KeyRound,
  MapPin,
  Pause,
  Phone,
  PhoneCall,
  Play,
} from 'lucide-react';
import {
  ABOUT_IMAGE,
  BUSINESS_HOURS,
  CATEGORY_META,
  GALLERY_WORKS,
  HERO_IMAGE,
  MENU_ITEMS,
  STORE_INFO,
  VISITOR_REVIEWS,
  type CategoryKey,
  type GalleryWork,
  type MenuItem,
} from './data/fleuroadData';
import { Navbar } from './components/Navbar';
import { FloralImage } from './components/FloralImage';
import { GalleryLightbox } from './components/GalleryLightbox';
import { ReservationSection } from './components/ReservationSection';
import { ReviewCard } from './components/ReviewCard';
import { useLiveBusinessStatus } from './utils/businessHours';

type GalleryFilter = 'all' | 'propose' | 'bouquet' | 'basket';

const GALLERY_FILTERS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: '전체보기' },
  { id: 'propose', label: '프로포즈 · 트렁크' },
  { id: 'bouquet', label: '맞춤 꽃다발' },
  { id: 'basket', label: '꽃바구니' },
];

const CATEGORIES_ORDER: CategoryKey[] = [
  '꽃다발',
  '꽃바구니',
  '프로포즈 & 웨딩',
  '클래스 & 화병꽂이',
];

export default function App() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryKey>('꽃다발');
  const [selectedItemId, setSelectedItemId] = useState<string>('bouquet-sig');
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('all');
  const [lightboxWork, setLightboxWork] = useState<GalleryWork | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isReviewsPaused, setIsReviewsPaused] = useState<boolean>(false);
  const liveBusinessStatus = useLiveBusinessStatus();

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    const canonicalUrl = window.location.origin + window.location.pathname;
    const ogImageUrl = new URL(HERO_IMAGE, window.location.origin).href;

    const setLinkTag = (rel: string, href: string) => {
      let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = href;
    };

    const setMetaTag = (attr: 'property' | 'name', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setLinkTag('canonical', canonicalUrl);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImageUrl);
    setMetaTag('name', 'twitter:image', ogImageUrl);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const copyText = useCallback(
    async (text: string, message: string) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        showToast(message);
      } catch {
        showToast('복사에 실패했습니다. 직접 선택하여 복사해 주세요.');
      }
    },
    [showToast]
  );

  const handleSelectCategory = (category: CategoryKey) => {
    setSelectedCategory(category);
    const items = MENU_ITEMS.filter((item) => item.category === category);
    if (!items.some((item) => item.id === selectedItemId)) {
      const preferred =
        items.find((item) => item.highlight === '추천') || items[0];
      if (preferred) setSelectedItemId(preferred.id);
    }
  };

  const handleSelectMenuItem = (item: MenuItem, scroll = false) => {
    setSelectedCategory(item.category);
    setSelectedItemId(item.id);
    if (scroll) {
      document
        .getElementById('reservation')
        ?.scrollIntoView({ behavior: 'smooth' });
      showToast(`'${item.name}' 상품이 예약 양식에 선택되었습니다.`);
    }
  };

  const handleReserveFromGallery = (work: GalleryWork) => {
    const matchedItem = MENU_ITEMS.find(
      (item) => item.id === work.recommendedItemId
    );
    if (matchedItem) {
      setSelectedCategory(matchedItem.category);
      setSelectedItemId(matchedItem.id);
    } else {
      setSelectedCategory(work.recommendedCategory);
    }
    setLightboxWork(null);
    document
      .getElementById('reservation')
      ?.scrollIntoView({ behavior: 'smooth' });
    showToast(`'${work.title}' 스타일로 예약 양식이 준비되었습니다.`);
  };

  const filteredWorks = useMemo(() => {
    if (galleryFilter === 'all') return GALLERY_WORKS;
    return GALLERY_WORKS.filter((w) => w.category === galleryFilter);
  }, [galleryFilter]);

  const reviewColumns = useMemo(() => {
    const col1 = [
      VISITOR_REVIEWS[0],
      VISITOR_REVIEWS[1],
      VISITOR_REVIEWS[2],
      VISITOR_REVIEWS[3],
    ];
    const col2 = [
      VISITOR_REVIEWS[2],
      VISITOR_REVIEWS[3],
      VISITOR_REVIEWS[4],
      VISITOR_REVIEWS[5],
    ];
    const col3 = [
      VISITOR_REVIEWS[4],
      VISITOR_REVIEWS[5],
      VISITOR_REVIEWS[6],
      VISITOR_REVIEWS[0],
    ];
    return [
      { id: 'col-1', items: [...col1, ...col1], speedClass: '' },
      {
        id: 'col-2',
        items: [...col2, ...col2],
        speedClass: 'animate-marquee-up-slow',
      },
      {
        id: 'col-3',
        items: [...col3, ...col3],
        speedClass: 'animate-marquee-up-medium',
      },
    ];
  }, []);

  const mobileReviews = useMemo(
    () => [...VISITOR_REVIEWS, ...VISITOR_REVIEWS],
    []
  );

  return (
    <div className="min-h-screen bg-cream text-charcoal pb-20 md:pb-0">
      <Navbar liveStatus={liveBusinessStatus} />

      <main>
        {/* 1. Hero Section */}
        <section className="relative min-h-[78svh] sm:min-h-[86vh] pt-20 pb-14 sm:pt-24 sm:pb-20 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <FloralImage
              src={HERO_IMAGE}
              alt="플레로드 꽃집 아틀리에에서 파스텔 꽃다발을 든 모습"
              fallbackTitle="FLEUROAD ATELIER"
              className="w-full h-full object-cover object-[56%_18%] sm:object-[50%_22%]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-charcoal/65 via-charcoal/45 to-cream" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center text-white mt-2 sm:mt-4 w-full">
            <p className="text-[11px] sm:text-sm font-medium tracking-[0.12em] sm:tracking-[0.18em] text-white/90 mb-4 sm:mb-5">
              세종시 보람동 꽃집 · 24시 무인픽업 플라워 아틀리에
            </p>

            <h1
              style={{
                fontSize: 'clamp(1.85rem, 6vw, 3.75rem)',
                textWrap: 'balance',
              }}
              className="font-serif-kr font-normal leading-[1.24] tracking-tight mb-4 sm:mb-6 drop-shadow-sm"
            >
              마음이 머무는 가장 아름다운 길,
              <br />
              <span className="font-display italic font-medium tracking-wide text-taupe">
                FLEUROAD
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto font-light leading-relaxed mb-7 sm:mb-10">
              세종시 꽃집 플레로드는 특별한 날의 설렘을 담는 맞춤 꽃다발과
              꽃바구니부터
              <br className="hidden sm:inline" /> 잊지 못할 고백을 위한{' '}
              <strong>세종 트렁크 프로포즈</strong>까지 정성을 다해 디자인합니다.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5 max-w-sm sm:max-w-none mx-auto">
              <a
                href="#reservation"
                className="w-full sm:w-auto min-h-[48px] px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-wood hover:bg-wood-dark text-white font-medium text-sm sm:text-base transition-colors shadow-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>온라인 꽃 예약하기</span>
              </a>
              <a
                href="#location"
                className="w-full sm:w-auto min-h-[48px] px-4 sm:px-6 py-3 sm:py-4 rounded-full bg-charcoal/75 hover:bg-charcoal/90 backdrop-blur-md border border-white/30 text-white text-xs sm:text-base transition-colors shadow-md inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-2 gap-y-0.5 sm:whitespace-nowrap"
              >
                <Clock className="w-4 h-4 text-taupe shrink-0" />
                <span className="font-semibold">
                  {liveBusinessStatus.statusTitle}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  |
                </span>
                <span className="text-xs sm:text-sm text-white/90 tabular-nums">
                  {liveBusinessStatus.todaySchedule.hoursText} ·{' '}
                  {liveBusinessStatus.formattedTime}
                </span>
              </a>
              <a
                href="#services"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 sm:py-4 rounded-full bg-white/92 hover:bg-white text-wood font-medium text-sm sm:text-base transition-colors shadow-sm inline-flex items-center justify-center whitespace-nowrap"
              >
                상품 · 가격표 보기
              </a>
            </div>
          </div>
        </section>

        {/* 2. Brand Philosophy & Atelier Introduction */}
        <section
          id="about"
          className="py-14 sm:py-22 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] sm:min-h-[380px] aspect-[4/5] sm:aspect-[3/4] lg:aspect-auto rounded-2xl sm:rounded-3xl overflow-hidden bg-sand border border-taupe/70">
                <FloralImage
                  src={ABOUT_IMAGE}
                  alt="보람동 꽃집 플레로드 아틀리에의 피치와 아이보리 정원 장미 화병 연출"
                  fallbackTitle="FLEUROAD"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-sage uppercase">
                  About Fleuroad
                </p>
                <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood leading-snug mt-2">
                  꽃이 피어나는 길 위에서
                  <br />
                  당신의 소중한 진심을 전합니다
                </h2>
              </div>

              <div className="space-y-4 text-charcoal/80 text-sm sm:text-base leading-relaxed">
                <p>
                  세종시 보람동 대방디엠시티에 자리한{' '}
                  <strong>보람동 꽃집 플레로드(FLEUROAD)</strong>는 계절마다
                  가장 신선하고 아름다운 생화를 엄선하여, 받는 분의 취향과
                  공간의 분위기에 어울리는 감각적인 플라워 디자인을 선보입니다.
                </p>
                <p>
                  단순한 꽃 선물을 넘어 한 사람의 인생에서 가장 빛나는 고백의
                  순간을 함께하는{' '}
                  <strong>프로포즈 꽃다발 및 세종 트렁크 프로포즈 연출</strong>
                  까지 세심한 상담을 통해 1:1 맞춤형으로 제작해 드립니다.
                </p>
              </div>

              <div className="pt-4 border-t border-taupe grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-semibold text-sage mb-1">
                    01. 1:1 맞춤 컬러링
                  </p>
                  <p className="text-sm text-wood font-medium leading-relaxed">
                    예약 시 원하는 무드와 색감 상담 후 신선한 생화 사입
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sage mb-1">
                    02. 세종 트렁크 프로포즈
                  </p>
                  <p className="text-sm text-wood font-medium leading-relaxed">
                    대형 부케부터 차량 트렁크 프로포즈 맞춤 데코
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-sage mb-1">
                    03. 24시 무인픽업
                  </p>
                  <p className="text-sm text-wood font-medium leading-relaxed">
                    이른 아침·늦은 퇴근길에도 사전 예약 후 편리하게 수령
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Signature Services & Price Guide */}
        <section
          id="services"
          className="py-14 sm:py-22 lg:py-28 bg-sand/70 border-y border-taupe/60"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
              <p className="text-xs font-semibold tracking-[0.25em] text-sage uppercase">
                Menu &amp; Price Guide
              </p>
              <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood mt-2 mb-3">
                상품 및 가격 안내
              </h2>
              <p className="text-sm sm:text-base text-charcoal/75">
                세종시 꽃집 플레로드의 맞춤 구성을 클릭하시면 아래 예약
                신청란에 자동으로 선택됩니다.
                <br className="hidden sm:inline" /> 계절 생화 사입 상황에 따라
                가장 아름다운 꽃으로 디자인해 드립니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
              {CATEGORIES_ORDER.map((category) => {
                const items = MENU_ITEMS.filter(
                  (item) => item.category === category
                );
                const meta = CATEGORY_META[category];

                return (
                  <div
                    key={category}
                    className="bg-cream rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-taupe flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-3 pb-3.5 sm:pb-4 mb-4 sm:mb-5 border-b border-taupe">
                        <div>
                          <h3 className="font-serif-kr text-lg sm:text-xl font-semibold text-wood">
                            {category}
                          </h3>
                          <p className="text-xs text-charcoal/55 mt-0.5">
                            {meta.en}
                          </p>
                        </div>
                        <span className="text-xs text-sage font-medium">
                          {meta.occasion}
                        </span>
                      </div>

                      <ul className="space-y-2.5">
                        {items.map((item) => {
                          const isRecommended = item.highlight === '추천';
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectMenuItem(item, true)}
                                className={`w-full min-h-[56px] text-left p-3.5 sm:p-4 rounded-2xl border transition-colors flex items-center justify-between gap-2.5 sm:gap-4 group ${
                                  isRecommended
                                    ? 'bg-sage-light/55 hover:bg-sage-light border-sage/35 hover:border-wood'
                                    : 'bg-white hover:bg-sand/70 border-taupe/70 hover:border-wood/50'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                    <span className="font-medium text-charcoal group-hover:text-wood text-sm sm:text-base">
                                      {item.name}
                                    </span>
                                    {item.highlight && (
                                      <span className="text-[11px] font-semibold text-sage whitespace-nowrap">
                                        · {item.highlight}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-charcoal/65 mt-1 leading-snug">
                                    {item.description}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                                  <span className="font-semibold text-wood text-xs sm:text-base tabular-nums whitespace-nowrap">
                                    {item.priceLabel}
                                  </span>
                                  <ChevronRight className="w-4 h-4 text-taupe group-hover:text-wood transition-colors" />
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {category === '클래스 & 화병꽂이' && (
                        <div className="mt-6 pt-5 border-t border-taupe/70 text-xs text-charcoal/75 space-y-1.5 leading-relaxed">
                          <p className="font-semibold text-wood flex items-center gap-1.5">
                            <Info className="w-3.5 h-3.5 text-sage" />
                            <span>예약 및 제작 안내</span>
                          </p>
                          <p>
                            특정 꽃이나 색감을 원하시는 경우 2~3일 전 예약해
                            주시면 가장 신선하게 준비해 드립니다.
                          </p>
                          <p>
                            영업시간 외 방문이 어려운 분들을 위해{' '}
                            <strong>무인픽업 서비스</strong>를 운영하고
                            있습니다.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Portfolio Archive Gallery */}
        <section
          id="gallery"
          className="py-14 sm:py-22 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-5 sm:gap-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-sage uppercase">
                Portfolio
              </p>
              <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood mt-2">
                플레로드 플라워 아카이브
              </h2>
            </div>

            <div
              role="group"
              aria-label="포트폴리오 카테고리 필터"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1 sm:pb-0"
            >
              {GALLERY_FILTERS.map((filter) => {
                const active = galleryFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setGalleryFilter(filter.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-wood text-white'
                        : 'bg-sand text-wood hover:bg-taupe'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredWorks.map((work) => (
              <article
                key={work.id}
                className="group rounded-2xl overflow-hidden bg-cream border border-taupe/80 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLightboxWork(work)}
                  className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-sand relative">
                    <FloralImage
                      src={work.image}
                      alt={work.title}
                      fallbackTitle={work.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="hidden sm:flex absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-charcoal/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity items-end p-4">
                      <span className="text-xs font-medium text-white">
                        크게 보기
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
                    <p className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-sage uppercase truncate">
                      {work.categoryLabel}
                    </p>
                    <h3 className="font-serif-kr text-sm sm:text-lg font-medium text-wood leading-snug line-clamp-2">
                      {work.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-charcoal/70 line-clamp-2">
                      {work.subtitle}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 p-5 sm:p-8 rounded-2xl bg-sand border border-taupe flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="hidden sm:flex w-11 h-11 rounded-full bg-cream border border-taupe items-center justify-center text-wood shrink-0">
                <Instagram className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-kr text-base sm:text-lg font-medium text-wood">
                  더 많은 실제 작업물은 인스타그램에서 확인하세요
                </h3>
                <p className="text-xs sm:text-sm text-charcoal/75 mt-0.5">
                  {STORE_INFO.instagramHandle} · 매일 업데이트되는 오늘의 꽃과
                  트렁크 프로포즈 후기
                </p>
              </div>
            </div>
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-wood hover:bg-wood-dark text-white text-sm font-medium transition-colors text-center shrink-0 whitespace-nowrap"
            >
              인스타그램 바로가기
            </a>
          </div>
        </section>

        {/* 5. Verified Visitor Reviews Marquee */}
        <section
          id="reviews"
          className="py-14 sm:py-24 bg-cream border-t border-taupe/60 overflow-hidden"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#029e47] mb-2">
                  N · 네이버 영수증 인증 방문자 리뷰
                </p>
                <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood">
                  플레로드를 다녀가신 분들의 진심
                </h2>
              </div>
              <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-charcoal/75 tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 font-bold">★★★★★</span>
                  <span className="text-wood font-semibold">5.0</span>
                  <span aria-hidden="true" className="hidden md:inline">
                    ·
                  </span>
                  <span className="hidden md:inline">
                    {isReviewsPaused
                      ? '일시 정지됨 · 편하게 읽어보세요'
                      : '마우스를 올리면 잠시 멈춥니다'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsReviewsPaused((prev) => !prev)}
                  aria-pressed={isReviewsPaused}
                  className="md:hidden inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-sand border border-taupe text-wood text-xs font-medium whitespace-nowrap"
                >
                  {isReviewsPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>다시 흐르게</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>잠시 멈춤</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="marquee-wrapper relative h-[410px] sm:h-[540px] overflow-hidden"
              onMouseEnter={() => setIsReviewsPaused(true)}
              onMouseLeave={() => setIsReviewsPaused(false)}
              onFocus={() => setIsReviewsPaused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsReviewsPaused(false);
                }
              }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-12 sm:h-16 bg-gradient-to-b from-cream to-transparent z-10" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-gradient-to-t from-cream to-transparent z-10" />

              {/* Mobile: Single vertical column scrolling upward */}
              <div className="md:hidden h-full overflow-hidden">
                <div
                  className={`animate-marquee-up gap-3.5 pb-3.5 ${
                    isReviewsPaused ? 'is-paused' : ''
                  }`}
                >
                  {mobileReviews.map((review, index) => (
                    <ReviewCard
                      key={`mob-${review.id}-${index}`}
                      review={review}
                      tabIndex={index < VISITOR_REVIEWS.length ? 0 : -1}
                    />
                  ))}
                </div>
              </div>

              {/* Tablet & Desktop: 2-3 staggered vertical columns scrolling upward */}
              <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 h-full">
                {reviewColumns.map((col, colIndex) => (
                  <div
                    key={col.id}
                    className={`h-full overflow-hidden ${
                      colIndex === 2 ? 'hidden lg:block' : ''
                    }`}
                  >
                    <div
                      className={`animate-marquee-up ${col.speedClass} gap-5 pb-5 ${
                        isReviewsPaused ? 'is-paused' : ''
                      }`}
                    >
                      {col.items.map((review, index) => (
                        <ReviewCard
                          key={`${col.id}-${review.id}-${index}`}
                          review={review}
                          tabIndex={index < col.items.length / 2 ? 0 : -1}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Interactive Reservation System */}
        <ReservationSection
          selectedCategory={selectedCategory}
          selectedItemId={selectedItemId}
          onSelectCategory={handleSelectCategory}
          onSelectItem={(item) => handleSelectMenuItem(item, false)}
          onCopyText={copyText}
          onShowToast={showToast}
        />

        {/* 7. Location & Business Hours */}
        <section
          id="location"
          className="py-14 sm:py-22 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
        >
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <p className="text-xs font-semibold tracking-[0.25em] text-sage uppercase">
              Location &amp; Hours
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood mt-2 mb-3">
              매장 안내 및 오시는 길
            </h2>
            <p className="text-sm sm:text-base text-charcoal/75">
              {STORE_INFO.address}에 위치해 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Hours Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-taupe flex flex-col justify-between gap-5 sm:gap-6">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 sm:mb-5 border-b border-taupe/70">
                  <h3 className="font-serif-kr text-lg sm:text-xl font-semibold text-wood flex items-center gap-2">
                    <Clock className="w-5 h-5 text-sage" />
                    <span>영업시간 안내</span>
                  </h3>
                  <div className="text-left sm:text-right">
                    <p
                      className={`text-xs font-semibold ${
                        liveBusinessStatus.isOpen ? 'text-sage' : 'text-wood'
                      }`}
                    >
                      {liveBusinessStatus.statusTitle} ·{' '}
                      <span className="tabular-nums">
                        {liveBusinessStatus.formattedTime}
                      </span>
                    </p>
                    <p className="text-[11px] text-charcoal/65 tabular-nums">
                      {liveBusinessStatus.statusDetail}
                    </p>
                  </div>
                </div>

                <ul className="space-y-1.5 text-sm">
                  {BUSINESS_HOURS.map((item) => {
                    const isToday = item.day === liveBusinessStatus.dayIndex;
                    return (
                      <li
                        key={item.day}
                        className={`flex justify-between items-center py-2.5 px-3.5 rounded-xl ${
                          isToday
                            ? 'bg-sand text-wood font-semibold'
                            : 'text-charcoal/85'
                        }`}
                      >
                        <span>
                          {item.name}
                          {isToday && (
                            <span className="ml-2 text-xs text-sage font-semibold">
                              · 오늘
                            </span>
                          )}
                        </span>
                        <span className="tabular-nums">{item.hoursText}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-sage-light border border-sage/30 flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-wood">
                    영업시간 이외에 무인픽업 가능합니다
                  </p>
                  <p className="text-xs text-charcoal/75 mt-1 leading-relaxed">
                    사전 예약 후 안내받으신 비밀번호로 원하시는 시간대에
                    편리하게 픽업하세요.
                  </p>
                </div>
              </div>
            </div>

            {/* Address & Links Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-taupe flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-4 sm:space-y-5">
                <h3 className="font-serif-kr text-lg sm:text-xl font-semibold text-wood flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-sage" />
                  <span>매장 위치 &amp; 연락처</span>
                </h3>

                <div className="p-4 rounded-2xl bg-cream border border-taupe/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-sage">도로명 주소</p>
                    <address className="not-italic text-sm sm:text-base font-medium text-charcoal mt-0.5">
                      {STORE_INFO.address}
                    </address>
                    <p className="text-xs text-charcoal/60 mt-0.5">
                      지번: {STORE_INFO.addressOld} (보람동 꽃집 · 대방디엠시티 1층)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(STORE_INFO.address, '매장 주소가 복사되었습니다.')
                    }
                    className="w-full sm:w-auto min-h-[42px] px-3.5 py-2.5 rounded-xl bg-white hover:bg-sand border border-taupe text-xs font-medium text-wood shrink-0 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>주소 복사</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-cream border border-taupe/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-sage">
                      전화 및 문자 상담
                    </p>
                    <p className="text-base sm:text-lg font-semibold text-wood mt-0.5 tabular-nums">
                      {STORE_INFO.phone}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          STORE_INFO.phone,
                          '전화번호가 복사되었습니다.'
                        )
                      }
                      className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white hover:bg-sand border border-taupe text-xs font-medium text-wood inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>번호 복사</span>
                    </button>
                    <a
                      href={`tel:${STORE_INFO.phone}`}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-wood hover:bg-wood-dark text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>전화 걸기</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 text-xs sm:text-sm pt-1">
                  <div className="p-4 rounded-2xl bg-sand/60 border border-taupe/60">
                    <p className="font-semibold text-wood mb-1 flex items-center gap-1.5">
                      <Car className="w-4 h-4 text-sage" />
                      <span>주차 안내</span>
                    </p>
                    <p className="text-charcoal/75 leading-relaxed">
                      대방디엠시티 상가 전용 주차장을 편리하게 이용하실 수
                      있습니다.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-sand/60 border border-taupe/60">
                    <p className="font-semibold text-wood mb-1 flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-sage" />
                      <span>매장 위치 팁</span>
                    </p>
                    <p className="text-charcoal/75 leading-relaxed">
                      세종시청 및 보람동 행정복지센터 인근 대방디엠시티 상가
                      C동 1층 128호입니다.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-taupe grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <a
                  href={STORE_INFO.naverMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] py-3 px-4 rounded-xl bg-[#03C75A] hover:bg-[#02b350] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span className="font-extrabold text-base leading-none">
                    N
                  </span>
                  <span>네이버 지도 길찾기</span>
                </a>
                <a
                  href={STORE_INFO.naverBlogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] py-3 px-4 rounded-xl bg-sand hover:bg-taupe text-wood font-semibold text-xs sm:text-sm border border-taupe flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>플레로드 블로그</span>
                </a>
                <a
                  href={STORE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] py-3 px-4 rounded-xl bg-wood hover:bg-wood-dark text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Instagram className="w-4 h-4" />
                  <span>인스타그램</span>
                </a>
              </div>
            </div>
          </div>

          {/* Crawl-friendly & Helpful Store FAQ matching Schema.org FAQPage */}
          <div className="mt-8 sm:mt-10 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-taupe">
            <h3 className="font-serif-kr text-lg sm:text-xl font-semibold text-wood mb-4">
              자주 묻는 질문 · 플레로드 이용 안내
            </h3>
            <div className="divide-y divide-taupe/70 text-xs sm:text-sm">
              <details className="py-3.5 group" open>
                <summary className="cursor-pointer font-semibold text-wood list-none flex items-center justify-between gap-2">
                  <span>
                    Q. 세종시 보람동 플레로드에서 영업시간 외 24시 무인픽업이
                    가능한가요?
                  </span>
                  <span className="text-sage text-xs shrink-0">+</span>
                </summary>
                <p className="text-charcoal/75 mt-2 leading-relaxed">
                  네, 가능합니다. 온라인 예약 시 &lsquo;영업시간 외 무인픽업
                  희망&rsquo;을 선택하시면 이른 아침(07:30~)이나 늦은
                  밤(~23:30)에도 안내받으신 픽업함 비밀번호로 편리하게 꽃을
                  수령하실 수 있습니다.
                </p>
              </details>
              <details className="py-3.5 group">
                <summary className="cursor-pointer font-semibold text-wood list-none flex items-center justify-between gap-2">
                  <span>
                    Q. 세종 트렁크 프로포즈는 며칠 전에 예약하는 것이 좋나요?
                  </span>
                  <span className="text-sage text-xs shrink-0">+</span>
                </summary>
                <p className="text-charcoal/75 mt-2 leading-relaxed">
                  세종 트렁크 프로포즈 및 특정 색감·꽃 지정 주문은 신선한 생화
                  사입과 차량 맞춤 데코 준비를 위해 최소 2~3일 전 사전 예약을
                  권장드립니다. 차종과 원하시는 무드를 남겨주시면 1:1 상담으로
                  맞춤 견적을 안내해 드립니다.
                </p>
              </details>
              <details className="py-3.5 group">
                <summary className="cursor-pointer font-semibold text-wood list-none flex items-center justify-between gap-2">
                  <span>Q. 보람동 플레로드 매장 방문 시 주차가 편한가요?</span>
                  <span className="text-sage text-xs shrink-0">+</span>
                </summary>
                <p className="text-charcoal/75 mt-2 leading-relaxed">
                  네, 세종시청과 보람동 행정복지센터 인근 대방디엠시티 상가 C동
                  1층 128호에 위치해 있으며 상가 전용 주차장을 편리하게 이용하실
                  수 있습니다.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-wood-dark text-cream/85 py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sm:gap-8">
          <div className="space-y-1.5">
            <p className="font-display text-2xl font-semibold tracking-[0.2em] text-white">
              {STORE_INFO.brand}
            </p>
            <p className="text-xs text-cream/65">
              상호명: 플레로드 ({STORE_INFO.brand}) · 세종시 꽃집 · 보람동 꽃집 ·
              세종 트렁크 프로포즈 · 맞춤 꽃다발 · 꽃바구니
            </p>
            <address className="not-italic text-xs text-cream/65 leading-relaxed">
              주소: {STORE_INFO.address} ({STORE_INFO.addressOld}) · 전화:{' '}
              {STORE_INFO.phone}
            </address>
            <p className="text-xs text-sage-light/85 pt-1">
              영업시간 이외에 사전 예약을 통한 24시 무인픽업이 가능합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-full border border-cream/25 hover:border-white text-xs text-white transition-colors whitespace-nowrap"
            >
              Instagram {STORE_INFO.instagramHandle}
            </a>
            <a
              href={STORE_INFO.naverMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-full border border-cream/25 hover:border-white text-xs text-white transition-colors whitespace-nowrap"
            >
              네이버 플레이스
            </a>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto mt-8 pt-6 border-t border-white/10 text-xs text-cream/45 flex flex-col sm:flex-row justify-between gap-2">
          <span>© FLEUROAD Flower Atelier. All rights reserved.</span>
          <span>Sejong-si, Boram-dong</span>
        </div>
      </footer>

      {/* Mobile Compact Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-cream/95 backdrop-blur-md border-t border-taupe px-3 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center gap-2 shadow-lg">
        <a
          href={`tel:${STORE_INFO.phone}`}
          className="flex-1 min-h-[42px] rounded-lg bg-sand border border-taupe text-wood text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>전화</span>
        </a>
        <a
          href={STORE_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[42px] rounded-lg bg-sand border border-taupe text-wood text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <Instagram className="w-3.5 h-3.5" />
          <span>인스타</span>
        </a>
        <a
          href="#reservation"
          className="flex-[1.4] min-h-[42px] rounded-lg bg-wood text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>간편 예약</span>
        </a>
      </div>

      {/* Lightbox Modal */}
      <GalleryLightbox
        work={lightboxWork}
        onClose={() => setLightboxWork(null)}
        onReserveWork={handleReserveFromGallery}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-2rem)] px-4 sm:px-5 py-3 rounded-2xl sm:rounded-full bg-wood-dark text-white text-xs sm:text-sm font-medium shadow-xl flex items-center gap-2 text-center sm:whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-sage-light shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
