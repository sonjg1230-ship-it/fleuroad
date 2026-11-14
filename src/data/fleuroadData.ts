import heroAtelierImg from '../assets/images/hero_flower_atelier_main_1794697341404.jpg';
import aboutAtelierImg from '../assets/images/about_floral_atelier_1794579150123.jpg';
import trunkProposeImg from '../assets/images/gallery_trunk_propose_1794579152285.jpg';
import signatureBouquetImg from '../assets/images/gallery_signature_bouquet_1794579152542.jpg';
import flowerBasketImg from '../assets/images/gallery_flower_basket_1794579152786.jpg';
import proposeBouquetImg from '../assets/images/gallery_propose_bouquet_1794579152466.jpg';

export type CategoryKey = '꽃다발' | '꽃바구니' | '프로포즈 & 웨딩' | '클래스 & 화병꽂이';

export interface MenuItem {
  id: string;
  category: CategoryKey;
  name: string;
  priceLabel: string;
  numericPrice: number | null;
  description: string;
  highlight?: '기본' | '추천';
}

export interface GalleryWork {
  id: string;
  category: 'propose' | 'bouquet' | 'basket';
  categoryLabel: string;
  title: string;
  subtitle: string;
  floralNotes: string;
  recommendedCategory: CategoryKey;
  recommendedItemId: string;
  image: string;
}

export interface ColorPaletteOption {
  id: string;
  label: string;
  description: string;
  swatches: [string, string, string];
}

export interface VisitorReview {
  id: string;
  author: string;
  date: string;
  visit: string;
  text: string;
  tags: string[];
}

export interface DaySchedule {
  day: number;
  name: string;
  openMinutes: number;
  closeMinutes: number;
  hoursText: string;
}

export const STORE_INFO = {
  brand: 'FLEUROAD',
  brandKo: '플레로드',
  address: '세종특별자치시 남세종로 480 대방디엠시티상가 C동 128호',
  addressOld: '세종시 보람동 738',
  phone: '0507-1353-5040',
  instagramHandle: '@fleuroad_atelier',
  instagramUrl: 'https://www.instagram.com/fleuroad_atelier',
  naverMapUrl:
    'https://map.naver.com/p/search/%EC%84%B8%EC%A2%85%20%EB%B3%B4%EB%9E%8C%EB%8F%99%20%ED%94%8C%EB%A0%88%EB%A1%9C%EB%93%9C',
  naverBlogUrl: 'https://blog.naver.com/fleuroad',
  kakaoUrl: 'https://pf.kakao.com',
  naverTalkUrl: 'https://talk.naver.com',
};

export const HERO_IMAGE = heroAtelierImg;
export const ABOUT_IMAGE = aboutAtelierImg;

export const CATEGORY_META: Record<
  CategoryKey,
  { en: string; occasion: string }
> = {
  꽃다발: { en: 'Hand-tied Bouquet', occasion: '기념일 · 축하' },
  꽃바구니: { en: 'Flower Basket', occasion: '생신 · 승진 · 출산' },
  '프로포즈 & 웨딩': { en: 'Propose · Trunk · Bouquet', occasion: '플레로드 특화' },
  '클래스 & 화병꽂이': { en: 'One-day Class · Vase', occasion: '취미 · 공간연출' },
};

export const MENU_ITEMS: MenuItem[] = [
  // 꽃다발
  {
    id: 'bouquet-s',
    category: '꽃다발',
    name: '꽃다발 S',
    priceLabel: '40,000원',
    numericPrice: 40000,
    description: '가벼운 축하, 데일리 선물 추천',
  },
  {
    id: 'bouquet-m',
    category: '꽃다발',
    name: '꽃다발 M',
    priceLabel: '60,000원',
    numericPrice: 60000,
    description: '가장 부담 없이 선물하기 좋은 표준 사이즈',
    highlight: '기본',
  },
  {
    id: 'bouquet-sig',
    category: '꽃다발',
    name: '시그니처 꽃다발',
    priceLabel: '80,000원',
    numericPrice: 80000,
    description: '플레로드의 감각적인 색감과 풍성한 볼륨감',
    highlight: '추천',
  },
  {
    id: 'bouquet-l',
    category: '꽃다발',
    name: '꽃다발 L',
    priceLabel: '100,000원',
    numericPrice: 100000,
    description: '특별한 기념일, 시상식, 풍성한 무드',
  },

  // 꽃바구니
  {
    id: 'basket-s',
    category: '꽃바구니',
    name: '꽃바구니 S',
    priceLabel: '70,000원',
    numericPrice: 70000,
    description: '아담하고 사랑스러운 테이블 사이즈 바구니',
  },
  {
    id: 'basket-m',
    category: '꽃바구니',
    name: '꽃바구니 M',
    priceLabel: '100,000원',
    numericPrice: 100000,
    description: '부모님 생신, 기념일 가장 인기 있는 기본 사이즈',
    highlight: '기본',
  },
  {
    id: 'basket-l',
    category: '꽃바구니',
    name: '꽃바구니 L',
    priceLabel: '130,000원',
    numericPrice: 130000,
    description: '고급 소재가 믹스된 풍성한 축하 바구니',
  },
  {
    id: 'basket-xl',
    category: '꽃바구니',
    name: '꽃바구니 XL',
    priceLabel: '200,000원',
    numericPrice: 200000,
    description: '환갑·칠순·VIP 행사 등 존재감이 돋보이는 대형 바구니',
  },

  // 프로포즈 & 웨딩
  {
    id: 'propose-std',
    category: '프로포즈 & 웨딩',
    name: '프로포즈 꽃다발',
    priceLabel: '100,000원',
    numericPrice: 100000,
    description: '로맨틱한 고백을 위한 메인 프로포즈 부케',
    highlight: '기본',
  },
  {
    id: 'propose-prem',
    category: '프로포즈 & 웨딩',
    name: '프로포즈 꽃다발 프리미엄',
    priceLabel: '150,000원',
    numericPrice: 150000,
    description: '수입 장미 및 고급 소재로 풍성하게 연출한 시그니처',
    highlight: '추천',
  },
  {
    id: 'propose-trunk',
    category: '프로포즈 & 웨딩',
    name: '트렁크 프로포즈',
    priceLabel: '맞춤 상담 견적',
    numericPrice: null,
    description: '차종 및 연출 구성(생화·쉬폰·캔들·레터링) 맞춤 견적',
  },
  {
    id: 'wedding-bouquet',
    category: '프로포즈 & 웨딩',
    name: '웨딩 부케 (본식 · 촬영)',
    priceLabel: '맞춤 상담 견적',
    numericPrice: null,
    description: '드레스 실루엣과 계절 생화에 맞춘 1:1 오더메이드 부케',
  },

  // 클래스 & 화병꽂이
  {
    id: 'class-oneday',
    category: '클래스 & 화병꽂이',
    name: '원데이 클래스',
    priceLabel: '맞춤 상담 견적',
    numericPrice: null,
    description: '꽃다발, 센터피스, 바구니 등 커리큘럼 및 인원별 맞춤 진행',
  },
  {
    id: 'vase-arrangement',
    category: '클래스 & 화병꽂이',
    name: '화병꽂이',
    priceLabel: '맞춤 상담 견적',
    numericPrice: null,
    description: '화병 포함 여부 및 공간 크기에 맞춘 인테리어 플라워',
  },
];

export const GALLERY_WORKS: GalleryWork[] = [
  {
    id: 'work-trunk',
    category: 'propose',
    categoryLabel: 'Trunk Propose',
    title: '로맨틱 감성 트렁크 프로포즈',
    subtitle: 'SUV · 세단 전 차종 맞춤형 생화 & 쉬폰 데코',
    floralNotes: '피치 가든 로즈 · 화이트 델피늄 · 은엽 아카시아 · 캔들 연출',
    recommendedCategory: '프로포즈 & 웨딩',
    recommendedItemId: 'propose-trunk',
    image: trunkProposeImg,
  },
  {
    id: 'work-sig-bouquet',
    category: 'bouquet',
    categoryLabel: 'Signature Bouquet',
    title: '소프트 애프리콧 시그니처 핸드타이드',
    subtitle: '결이 살아있는 코튼 페이퍼와 실크 리본 마감',
    floralNotes: '애프리콧 가든 로즈 · 더스티 핑크 리시안셔스 · 화이트 스위트피',
    recommendedCategory: '꽃다발',
    recommendedItemId: 'bouquet-sig',
    image: signatureBouquetImg,
  },
  {
    id: 'work-basket',
    category: 'basket',
    categoryLabel: 'Flower Basket',
    title: '선샤인 라넌큘러스 내추럴 꽃바구니',
    subtitle: '따스한 햇살을 담은 라탄 핸들 바스켓',
    floralNotes: '버터 옐로우 라넌큘러스 · 카모마일 · 크림 스프레이 로즈 · 유칼립투스',
    recommendedCategory: '꽃바구니',
    recommendedItemId: 'basket-m',
    image: flowerBasketImg,
  },
  {
    id: 'work-propose-bouquet',
    category: 'propose',
    categoryLabel: 'Propose & Wedding',
    title: '퓨어 아이보리 & 블러쉬 프로포즈 부케',
    subtitle: '평생 기억될 고백과 웨딩 촬영을 위한 내추럴 라인',
    floralNotes: '아이보리 오하라 로즈 · 블러쉬 작약 · 화이트 라넌큘러스 · 자스민 덩굴',
    recommendedCategory: '프로포즈 & 웨딩',
    recommendedItemId: 'propose-prem',
    image: proposeBouquetImg,
  },
];

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    id: 'fleuroad-mix',
    label: '플레로드 추천 (계절 믹스)',
    description: '당일 가장 신선한 제철 생화로 조화롭게 배색',
    swatches: ['#E8C2B0', '#FAF4EC', '#85967E'],
  },
  {
    id: 'pink-peach',
    label: '화사한 핑크 & 피치 톤',
    description: '부드럽고 사랑스러운 로맨틱 무드',
    swatches: ['#F0B7B3', '#F5D0B5', '#F9ECE4'],
  },
  {
    id: 'white-green',
    label: '깨끗한 화이트 & 그린 톤',
    description: '맑고 단정한 내추럴 아틀리에 무드',
    swatches: ['#F8F7F2', '#DCE3D5', '#6E8268'],
  },
  {
    id: 'red-burgundy',
    label: '로맨틱 레드 & 버건디 톤',
    description: '깊이 있고 드라마틱한 고백의 순간',
    swatches: ['#8C2D38', '#C4535E', '#EBD5D2'],
  },
  {
    id: 'yellow-orange',
    label: '상큼한 옐로우 & 오렌지 톤',
    description: '생기 있고 밝은 축하의 에너지를 담은 색감',
    swatches: ['#F3C969', '#E99B62', '#FAF3DC'],
  },
];

export const BUSINESS_HOURS: DaySchedule[] = [
  { day: 1, name: '월요일', openMinutes: 10 * 60, closeMinutes: 20 * 60, hoursText: '10:00 - 20:00' },
  { day: 2, name: '화요일', openMinutes: 13 * 60, closeMinutes: 20 * 60, hoursText: '13:00 - 20:00' },
  { day: 3, name: '수요일', openMinutes: 10 * 60, closeMinutes: 20 * 60, hoursText: '10:00 - 20:00' },
  { day: 4, name: '목요일', openMinutes: 10 * 60, closeMinutes: 20 * 60, hoursText: '10:00 - 20:00' },
  { day: 5, name: '금요일', openMinutes: 10 * 60, closeMinutes: 20 * 60, hoursText: '10:00 - 20:00' },
  { day: 6, name: '토요일', openMinutes: 10 * 60, closeMinutes: 18 * 60, hoursText: '10:00 - 18:00' },
  { day: 0, name: '일요일', openMinutes: 11 * 60, closeMinutes: 15 * 60 + 30, hoursText: '11:00 - 15:30' },
];

export const VISITOR_REVIEWS: VisitorReview[] = [
  {
    id: 'rev-1',
    author: 'Abunchofflower',
    date: '2026.11.12',
    visit: '1번째 방문 · 영수증 인증',
    text: '색감도 예쁘고 항상 정성스럽게 만들어주셔서 너무너무 만족스러워요 ♡',
    tags: ['감각적이에요', '꽃 조합이 예뻐요', '싱싱해요'],
  },
  {
    id: 'rev-2',
    author: '민152',
    date: '2026.11.07',
    visit: '1번째 방문 · 영수증 인증',
    text: '친구한테 추천받아서 방문했습니다! 직접 받아보니까 훨씬 더 마음에 들었습니다. 가격대도 자유롭게 선택 가능했고 색상, 크기, 분위기까지 정말 마음에 들게 만들어주셨어요!',
    tags: ['맞춤 제작을 잘해요', '꽃 조합이 예뻐요', '친절해요'],
  },
  {
    id: 'rev-3',
    author: 'bbanggle2',
    date: '2026.11.04',
    visit: '1번째 방문 · 영수증 인증',
    text: '집에 꽂아두려고 꽃 사러 방문했는데 정말 만족스러웠어요. 제 취향에 맞게 추천해 주시고, 원하는 느낌과 예산에 맞춰 가격도 합리적으로 잘 맞춰주셔서 감사했어요.',
    tags: ['추천을 잘해줘요', '싱싱해요', '친절해요'],
  },
  {
    id: 'rev-4',
    author: '알콩맘521',
    date: '2026.10.31',
    visit: '1번째 방문 · 영수증 인증',
    text: '그림과 어울리는 색감으로 부탁드렸는데 너무 예쁘게 잘해주셔서 선물받은 아이가 좋아했어요. 요청대로 세심하게 맞춰주셔서 보람동에서 제일 예쁜 꽃집 같아요.',
    tags: ['감각적이에요', '포장이 정성스러워요', '주차하기 편해요'],
  },
  {
    id: 'rev-5',
    author: 'ppa****',
    date: '2026.10.30',
    visit: '1번째 방문 · 영수증 인증',
    text: '진짜 엄청 이쁘게 잘해주셨어요. 가격도 합리적이고 꽃다발 산 곳 중에 여기가 제일 예쁜 거 같아요. 이쁘게 만들어주셔서 감사합니다!',
    tags: ['감각적이에요', '싱싱해요', '포장이 정성스러워요'],
  },
  {
    id: 'rev-6',
    author: '기복e',
    date: '2026.10.29',
    visit: '2번째 방문 · 영수증 인증',
    text: '다른 꽃집은 금방 시드는데 플레로드는 정말 꽃이 오래가요! 꽃 소재도 센스가 좋아서 꽃 선물할 때 무조건 여기만 다녀요.',
    tags: ['싱싱해요', '감각적이에요', '친절해요'],
  },
  {
    id: 'rev-7',
    author: '가위51',
    date: '2026.10.09',
    visit: '영수증 인증',
    text: '한송이씩 선물하고 싶은 분들께 완전 추천드립니다. 사장님 친절하시고 꽃 조합도 환상적이에요. 꽃선물은 무조건 플레로드!',
    tags: ['꽃 조합이 예뻐요', '친절해요', '포장이 정성스러워요'],
  },
];
