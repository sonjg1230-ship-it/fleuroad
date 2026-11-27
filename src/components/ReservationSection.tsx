import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  MessageSquare,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BUSINESS_HOURS,
  COLOR_PALETTES,
  MENU_ITEMS,
  STORE_INFO,
  type CategoryKey,
  type MenuItem,
} from '../data/fleuroadData';
import {
  formatKoreaDisplayDate,
  getKoreaDateIso,
  getKoreaNowMinutes,
  getKoreaWeekdayFromIso,
} from '../utils/businessHours';

export interface ReservationRecord {
  id: string;
  createdAt: string;
  category: CategoryKey;
  itemName: string;
  priceLabel: string;
  pickupDate: string;
  pickupTime: string;
  unmannedPickup: boolean;
  colorTone: string;
  customerName: string;
  customerPhone: string;
  note: string;
  status: 'confirmed' | 'cancelled';
}

interface ReservationSectionProps {
  selectedCategory: CategoryKey;
  selectedItemId: string;
  onSelectCategory: (cat: CategoryKey) => void;
  onSelectItem: (item: MenuItem) => void;
  onCopyText: (text: string, toastMessage: string) => void;
  onShowToast: (message: string) => void;
}

const CATEGORIES: CategoryKey[] = [
  '꽃다발',
  '꽃바구니',
  '프로포즈 & 웨딩',
  '클래스 & 화병꽂이',
];

const STORAGE_KEY = 'fleuroad_reservations_v1';

function formatPhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function buildTimeSlots(openMin: number, closeMin: number): string[] {
  const slots: string[] = [];
  for (let m = openMin; m <= closeMin - 30; m += 60) {
    const h = String(Math.floor(m / 60)).padStart(2, '0');
    const min = String(m % 60).padStart(2, '0');
    slots.push(`${h}:${min}`);
  }
  return slots;
}

function slotToMinutes(slot: string): number {
  const [h, m] = slot.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

const UNMANNED_SLOTS = [
  '07:30',
  '08:30',
  '09:30',
  '20:30',
  '21:30',
  '22:30',
  '23:30',
];

function createReservationCode(dateStr: string): string {
  const compact = (dateStr || getKoreaDateIso(0)).replace(/-/g, '').slice(2);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `FLR-${compact}-${rand}`;
}

export function ReservationSection({
  selectedCategory,
  selectedItemId,
  onSelectCategory,
  onSelectItem,
  onCopyText,
  onShowToast,
}: ReservationSectionProps) {
  const [activeMode, setActiveMode] = useState<'create' | 'lookup'>('create');
  const [koreaTodayIso, setKoreaTodayIso] = useState<string>(() =>
    getKoreaDateIso(0)
  );
  const [koreaNowMin, setKoreaNowMin] = useState<number>(() =>
    getKoreaNowMinutes()
  );

  const [pickupDate, setPickupDate] = useState<string>(koreaTodayIso);
  const [pickupTime, setPickupTime] = useState<string>('14:00');
  const [unmannedPickup, setUnmannedPickup] = useState<boolean>(false);
  const [colorToneId, setColorToneId] = useState<string>(COLOR_PALETTES[0].id);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [extraNote, setExtraNote] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
    date?: string;
  }>({});

  const [reservations, setReservations] = useState<ReservationRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReservationRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [latestConfirmed, setLatestConfirmed] =
    useState<ReservationRecord | null>(null);

  // Lookup state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState<string>('14:00');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  useEffect(() => {
    const syncClock = () => {
      setKoreaTodayIso(getKoreaDateIso(0));
      setKoreaNowMin(getKoreaNowMinutes());
    };
    const timer = window.setInterval(syncClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  const categoryItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  const selectedItem = useMemo(
    () =>
      MENU_ITEMS.find((item) => item.id === selectedItemId) ||
      categoryItems[0] ||
      MENU_ITEMS[0],
    [selectedItemId, categoryItems]
  );

  const selectedPalette = useMemo(
    () =>
      COLOR_PALETTES.find((p) => p.id === colorToneId) || COLOR_PALETTES[0],
    [colorToneId]
  );

  const selectedDaySchedule = useMemo(() => {
    const dayIndex = getKoreaWeekdayFromIso(pickupDate || koreaTodayIso);
    return (
      BUSINESS_HOURS.find((s) => s.day === dayIndex) || BUSINESS_HOURS[0]
    );
  }, [pickupDate, koreaTodayIso]);

  const availableTimeSlots = useMemo(() => {
    if (unmannedPickup) {
      return UNMANNED_SLOTS;
    }
    return buildTimeSlots(
      selectedDaySchedule.openMinutes,
      selectedDaySchedule.closeMinutes
    );
  }, [unmannedPickup, selectedDaySchedule]);

  const isTodaySelected = pickupDate === koreaTodayIso;

  const bookedSlotsOnDate = useMemo(() => {
    return new Set(
      reservations
        .filter((r) => r.status === 'confirmed' && r.pickupDate === pickupDate)
        .map((r) => r.pickupTime)
    );
  }, [reservations, pickupDate]);

  const slotStatuses = useMemo(() => {
    return availableTimeSlots.map((slot) => {
      const slotMin = slotToMinutes(slot);
      const isPastToday = isTodaySelected && slotMin < koreaNowMin + 30;
      const isAlreadyBooked = bookedSlotsOnDate.has(slot);
      return {
        slot,
        disabled: isPastToday || isAlreadyBooked,
        isPastToday,
        isAlreadyBooked,
      };
    });
  }, [availableTimeSlots, isTodaySelected, koreaNowMin, bookedSlotsOnDate]);

  const remainingSlots = useMemo(
    () => slotStatuses.filter((s) => !s.disabled).map((s) => s.slot),
    [slotStatuses]
  );

  const remainingUnmannedToday = useMemo(
    () =>
      UNMANNED_SLOTS.filter(
        (slot) =>
          slotToMinutes(slot) >= koreaNowMin + 30 &&
          !bookedSlotsOnDate.has(slot)
      ),
    [koreaNowMin, bookedSlotsOnDate]
  );

  const availabilityBanner = useMemo(() => {
    const isCustomConsultation =
      selectedItem.id === 'propose-trunk' ||
      selectedItem.id === 'wedding-bouquet';
    const remainingCount = remainingSlots.length;
    const earliestSlot = remainingSlots[0] || null;
    const tomorrowIso = getKoreaDateIso(1);

    if (isTodaySelected) {
      if (remainingCount > 0) {
        if (isCustomConsultation) {
          return {
            tone: 'warm' as const,
            badgeText: '당일 진행 · 상담 필수',
            headline: `오늘 남은 ${unmannedPickup ? '무인픽업' : '매장 픽업'} 슬롯 ${remainingCount}개`,
            subtext: `가장 빠른 시간 ${earliestSlot} · 프로포즈/웨딩 당일 제작은 유선·톡 상담 후 확정됩니다.`,
            canSwitchUnmanned: false,
            canSwitchTomorrow: false,
            tomorrowIso,
          };
        }
        return {
          tone: 'open' as const,
          badgeText: unmannedPickup
            ? '오늘 24시 무인픽업 제작 가능'
            : '오늘 당일 제작 가능',
          headline: `남은 예약 슬롯 ${remainingCount}개`,
          subtext: `가장 빠른 픽업 ${earliestSlot} · 지금 주문하시면 오늘 싱싱한 생화로 제작해 드립니다.`,
          canSwitchUnmanned: false,
          canSwitchTomorrow: false,
          tomorrowIso,
        };
      }

      if (!unmannedPickup && remainingUnmannedToday.length > 0) {
        return {
          tone: 'warm' as const,
          badgeText: '오늘 매장 픽업 마감',
          headline: `오늘 야간 무인픽업 ${remainingUnmannedToday.length}개 슬롯 가능`,
          subtext: `가장 빠른 무인픽업 ${remainingUnmannedToday[0]} · 무인픽업 또는 내일(${tomorrowIso})로 예약하실 수 있습니다.`,
          canSwitchUnmanned: true,
          canSwitchTomorrow: true,
          tomorrowIso,
        };
      }

      return {
        tone: 'closed' as const,
        badgeText: '오늘 당일 픽업 마감',
        headline: '내일 제작 · 예약 접수 중',
        subtext: `내일(${tomorrowIso}) 날짜를 선택하시면 오전부터 편한 시간대에 픽업 가능합니다.`,
        canSwitchUnmanned: false,
        canSwitchTomorrow: true,
        tomorrowIso,
      };
    }

    return {
      tone: 'open' as const,
      badgeText: isCustomConsultation
        ? '사전 1:1 맞춤 상담 · 제작 가능'
        : '예약 · 맞춤 제작 가능',
      headline: `남은 픽업 슬롯 ${remainingCount}개`,
      subtext:
        remainingCount > 0
          ? `가장 빠른 픽업 ${earliestSlot} · 원하시는 색감과 계절 생화 지정이 가능합니다.`
          : '선택한 날짜의 슬롯이 모두 마감되었습니다. 다른 날짜를 선택해 주세요.',
      canSwitchUnmanned: false,
      canSwitchTomorrow: false,
      tomorrowIso,
    };
  }, [
    isTodaySelected,
    selectedItem.id,
    remainingSlots,
    unmannedPickup,
    remainingUnmannedToday,
  ]);

  // Keep pickupTime aligned to a selectable slot whenever slots, mode, or date changes
  useEffect(() => {
    if (remainingSlots.length > 0 && !remainingSlots.includes(pickupTime)) {
      setPickupTime(remainingSlots[0]);
    } else if (
      remainingSlots.length === 0 &&
      availableTimeSlots.length > 0 &&
      !availableTimeSlots.includes(pickupTime)
    ) {
      setPickupTime(availableTimeSlots[0]);
    }
  }, [remainingSlots, availableTimeSlots, pickupTime]);

  const generatedInquiryText = useMemo(() => {
    const unmannedText = unmannedPickup ? ' (영업시간 외 무인픽업 희망)' : '';
    const noteText = extraNote.trim() ? extraNote.trim() : '없음';
    const customerLine =
      customerName.trim() || customerPhone.trim()
        ? `• 예약자 정보: ${customerName.trim() || '미입력'} (${customerPhone.trim() || '연락처 미입력'})\n`
        : '';
    const codeLine = latestConfirmed
      ? `• 예약 접수번호: ${latestConfirmed.id}\n`
      : '';

    return `[플레로드 FLEUROAD 예약 문의]
${codeLine}• 선택 상품: ${selectedItem.name}
• 상품 가격: ${selectedItem.priceLabel}
• 픽업 희망일시: ${pickupDate || '미정'} ${pickupTime}${unmannedText}
• 선호 색감/무드: ${selectedPalette.label}
${customerLine}• 요청사항: ${noteText}

안녕하세요! 위 내용으로 예약 확정 상담 부탁드립니다 :)`;
  }, [
    latestConfirmed,
    selectedItem,
    pickupDate,
    pickupTime,
    unmannedPickup,
    selectedPalette,
    customerName,
    customerPhone,
    extraNote,
  ]);

  const handleSubmitReservation = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; phone?: string; date?: string } = {};
    const phoneDigits = customerPhone.replace(/\D/g, '');

    if (!customerName.trim()) {
      errors.name = '예약자 성함을 입력해 주세요.';
    }
    if (phoneDigits.length < 10) {
      errors.phone = '유효한 연락처(10~11자리)를 입력해 주세요.';
    }
    if (!pickupDate) {
      errors.date = '픽업 날짜를 선택해 주세요.';
    } else if (remainingSlots.length === 0 || !remainingSlots.includes(pickupTime)) {
      errors.date =
        '선택하신 날짜의 픽업 시간이 마감되었습니다. 무인픽업 또는 다른 날짜를 선택해 주세요.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onShowToast('예약 가능한 날짜와 시간을 확인해 주세요.');
      return;
    }

    setFormErrors({});
    const newRecord: ReservationRecord = {
      id: createReservationCode(pickupDate),
      createdAt: formatKoreaDisplayDate(),
      category: selectedCategory,
      itemName: selectedItem.name,
      priceLabel: selectedItem.priceLabel,
      pickupDate,
      pickupTime,
      unmannedPickup,
      colorTone: selectedPalette.label,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      note: extraNote.trim() || '없음',
      status: 'confirmed',
    };

    setReservations((prev) => [newRecord, ...prev]);
    setLatestConfirmed(newRecord);
    onShowToast(`예약 접수(${newRecord.id})가 완료되었습니다.`);
  };

  const handleCancelReservation = (id: string) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r))
    );
    setConfirmCancelId(null);
    onShowToast('예약이 취소되었습니다.');
  };

  const handleSaveTimeEdit = (id: string) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, pickupTime: editTime } : r))
    );
    setEditingId(null);
    onShowToast('픽업 희망 시간이 변경되었습니다.');
  };

  const handleDeleteRecord = (id: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== id));
    onShowToast('예약 내역이 삭제되었습니다.');
  };

  const formatRecordForCopy = (record: ReservationRecord): string => {
    return `[플레로드 FLEUROAD 예약 내역]
• 예약 접수번호: ${record.id}
• 선택 상품: ${record.itemName} (${record.priceLabel})
• 픽업 일시: ${record.pickupDate} ${record.pickupTime}${record.unmannedPickup ? ' (무인픽업)' : ''}
• 선호 색감: ${record.colorTone}
• 예약자: ${record.customerName} (${record.customerPhone})
• 요청사항: ${record.note}`;
  };

  const activeReservationCount = reservations.filter(
    (r) => r.status === 'confirmed'
  ).length;

  const filteredReservations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reservations;
    return reservations.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.includes(q) ||
        r.itemName.toLowerCase().includes(q)
    );
  }, [reservations, searchQuery]);

  return (
    <section
      id="reservation"
      className="py-14 sm:py-22 lg:py-28 bg-sand/75 border-y border-taupe/70"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Mode Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-sage uppercase">
              Online Reservation
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-4xl text-wood mt-2 leading-tight">
              간편 플라워 예약 및 상담 신청
            </h2>
            <p className="text-sm sm:text-base text-charcoal/75 mt-2.5">
              원하시는 상품과 픽업 일정을 선택해 바로 예약을 접수하거나, 완성된 문의서를
              카카오톡·인스타 DM·문자로 간편하게 전송해 보세요.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="예약 기능 전환"
            className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-cream border border-taupe shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'create'}
              onClick={() => setActiveMode('create')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeMode === 'create'
                  ? 'bg-wood text-white'
                  : 'text-charcoal/75 hover:text-wood'
              }`}
            >
              새 예약 신청
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'lookup'}
              onClick={() => setActiveMode('lookup')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                activeMode === 'lookup'
                  ? 'bg-wood text-white'
                  : 'text-charcoal/75 hover:text-wood'
              }`}
            >
              내 예약 조회 ({activeReservationCount})
            </button>
          </div>
        </div>

        {activeMode === 'create' ? (
          <form
            onSubmit={handleSubmitReservation}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 bg-cream p-4 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl border border-taupe shadow-sm"
          >
            {/* Left Column: Booking Steps */}
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Category & Menu Item */}
              <div className="space-y-3.5 sm:space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-wood">
                    01. 상품 카테고리 및 구성 선택
                  </label>
                  <span className="text-xs font-medium text-sage tabular-nums">
                    선택 금액 · {selectedItem.priceLabel}
                  </span>
                </div>

                {/* Category Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = cat === selectedCategory;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat);
                          setLatestConfirmed(null);
                        }}
                        className={`min-h-[44px] py-2.5 px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap truncate ${
                          active
                            ? 'border-wood bg-wood text-white'
                            : 'border-taupe bg-white text-charcoal hover:border-wood/60'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Sub-Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {categoryItems.map((item) => {
                    const isSelected = item.id === selectedItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectItem(item);
                          setLatestConfirmed(null);
                        }}
                        className={`min-h-[60px] p-3.5 sm:p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'border-wood bg-wood text-white shadow-sm'
                            : 'border-taupe bg-white hover:border-wood/50 text-charcoal'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="font-medium text-sm leading-snug">
                            {item.name}
                          </span>
                          {item.highlight && (
                            <span
                              className={`text-[11px] font-medium shrink-0 ${
                                isSelected ? 'text-taupe' : 'text-sage'
                              }`}
                            >
                              {item.highlight}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span
                            className={`text-xs line-clamp-1 ${
                              isSelected ? 'text-white/75' : 'text-charcoal/60'
                            }`}
                          >
                            {item.description}
                          </span>
                          <span
                            className={`text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                              isSelected ? 'text-taupe' : 'text-wood'
                            }`}
                          >
                            {item.priceLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Pickup Date & Time Slots */}
              <div className="space-y-4 pt-6 border-t border-taupe/70">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                  <label
                    htmlFor="pickup-date"
                    className="text-sm font-semibold text-wood"
                  >
                    02. 픽업(행사) 날짜 및 시간 선택
                  </label>
                  <span className="text-xs text-charcoal/65 tabular-nums">
                    {selectedDaySchedule.name} 영업시간 · {selectedDaySchedule.hoursText}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <input
                      id="pickup-date"
                      type="date"
                      min={koreaTodayIso}
                      value={pickupDate}
                      onChange={(e) => {
                        setPickupDate(e.target.value);
                        setFormErrors((prev) => ({ ...prev, date: undefined }));
                        setLatestConfirmed(null);
                      }}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-taupe bg-white text-base sm:text-sm text-charcoal tabular-nums focus:outline-none focus:border-wood"
                    />
                    {formErrors.date && (
                      <p className="text-xs text-red-700 mt-1.5">
                        {formErrors.date}
                      </p>
                    )}
                  </div>

                  {/* Unmanned Pickup Toggle */}
                  <label
                    htmlFor="unmanned-pickup"
                    className={`min-h-[46px] px-4 py-2.5 rounded-xl border cursor-pointer flex items-center gap-3 transition-colors ${
                      unmannedPickup
                        ? 'bg-sage-light border-sage text-wood'
                        : 'bg-white border-taupe text-charcoal hover:border-wood/50'
                    }`}
                  >
                    <input
                      id="unmanned-pickup"
                      type="checkbox"
                      checked={unmannedPickup}
                      onChange={(e) => {
                        setUnmannedPickup(e.target.checked);
                        setLatestConfirmed(null);
                      }}
                      className="w-4 h-4 accent-wood rounded cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium leading-tight">
                        영업시간 외 무인픽업 희망
                      </p>
                      <p className="text-[11px] text-charcoal/65 mt-0.5 truncate">
                        이른 아침 · 늦은 밤 비밀번호 픽업
                      </p>
                    </div>
                  </label>
                </div>

                {/* Live Same-Day Production & Remaining Slot Status Bar */}
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-3.5 sm:p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    availabilityBanner.tone === 'open'
                      ? 'bg-sage-light/70 border-sage/35 text-wood'
                      : availabilityBanner.tone === 'warm'
                        ? 'bg-sand border-wood/30 text-wood'
                        : 'bg-white border-taupe text-charcoal'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-semibold text-wood">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          availabilityBanner.tone === 'open'
                            ? 'text-sage'
                            : 'text-wood'
                        }`}
                      />
                      <span>{availabilityBanner.badgeText}</span>
                      <span aria-hidden="true" className="text-taupe">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {availabilityBanner.headline}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-charcoal/75 leading-snug tabular-nums pl-6">
                      {availabilityBanner.subtext}
                    </p>
                  </div>

                  {(availabilityBanner.canSwitchUnmanned ||
                    availabilityBanner.canSwitchTomorrow) && (
                    <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:pl-0 shrink-0">
                      {availabilityBanner.canSwitchUnmanned && (
                        <button
                          type="button"
                          onClick={() => {
                            setUnmannedPickup(true);
                            setLatestConfirmed(null);
                          }}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-wood hover:bg-wood-dark text-white text-[11px] font-medium whitespace-nowrap transition-colors"
                        >
                          야간 무인픽업 선택
                        </button>
                      )}
                      {availabilityBanner.canSwitchTomorrow && (
                        <button
                          type="button"
                          onClick={() => {
                            setPickupDate(availabilityBanner.tomorrowIso);
                            setLatestConfirmed(null);
                          }}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white hover:bg-cream border border-taupe text-wood text-[11px] font-medium whitespace-nowrap transition-colors"
                        >
                          내일 예약하기
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Selectable Time Slot Grid */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal/70 mb-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-sage" />
                      <span>
                        {unmannedPickup
                          ? '무인픽업 희망 시간대 선택'
                          : `${selectedDaySchedule.name} 매장 픽업 가능 시간`}
                      </span>
                    </span>
                    <span className="tabular-nums font-medium text-wood">
                      예약 가능 {remainingSlots.length} /{' '}
                      {availableTimeSlots.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {slotStatuses.map(
                      ({ slot, disabled, isPastToday, isAlreadyBooked }) => {
                        const active = !disabled && slot === pickupTime;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={disabled}
                            title={
                              isPastToday
                                ? '이미 지난 시간입니다'
                                : isAlreadyBooked
                                  ? '이미 선택·접수된 시간입니다'
                                  : `${slot} 픽업 선택`
                            }
                            onClick={() => {
                              setPickupTime(slot);
                              setLatestConfirmed(null);
                            }}
                            className={`min-h-[42px] py-2 px-2 rounded-lg border text-xs sm:text-sm font-medium tabular-nums transition-colors ${
                              disabled
                                ? 'border-taupe/60 bg-sand/45 text-charcoal/35 line-through cursor-not-allowed'
                                : active
                                  ? 'border-wood bg-wood text-white'
                                  : 'border-taupe bg-white text-charcoal hover:border-wood/60'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              {/* Step 3: Color Mood Palette */}
              <div className="space-y-3 pt-6 border-t border-taupe/70">
                <label className="block text-sm font-semibold text-wood">
                  03. 선호 색감 · 무드 선택
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COLOR_PALETTES.map((palette) => {
                    const active = palette.id === colorToneId;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() => {
                          setColorToneId(palette.id);
                          setLatestConfirmed(null);
                        }}
                        className={`min-h-[54px] p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                          active
                            ? 'border-wood bg-sand/90'
                            : 'border-taupe bg-white hover:border-wood/50'
                        }`}
                      >
                        <div className="flex -space-x-1.5 shrink-0">
                          {palette.swatches.map((hex) => (
                            <span
                              key={hex}
                              style={{ backgroundColor: hex }}
                              className="w-5 h-5 rounded-full border border-white shadow-xs"
                            />
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-wood truncate">
                            {palette.label}
                          </p>
                          <p className="text-[11px] text-charcoal/65 truncate">
                            {palette.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Customer Info & Notes */}
              <div className="space-y-4 pt-6 border-t border-taupe/70">
                <label className="block text-sm font-semibold text-wood">
                  04. 예약자 정보 및 요청사항
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="block text-xs font-medium text-charcoal/75 mb-1.5"
                    >
                      예약자 성함 <span className="text-wood">*</span>
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      placeholder="예: 김서연"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setFormErrors((prev) => ({ ...prev, name: undefined }));
                        setLatestConfirmed(null);
                      }}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-taupe bg-white text-base sm:text-sm text-charcoal focus:outline-none focus:border-wood"
                    />
                    {formErrors.name && (
                      <p className="text-xs text-red-700 mt-1">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="block text-xs font-medium text-charcoal/75 mb-1.5"
                    >
                      연락처 <span className="text-wood">*</span>
                    </label>
                    <input
                      id="customer-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="010-0000-0000"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(formatPhoneNumber(e.target.value));
                        setFormErrors((prev) => ({ ...prev, phone: undefined }));
                        setLatestConfirmed(null);
                      }}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-taupe bg-white text-base sm:text-sm text-charcoal tabular-nums focus:outline-none focus:border-wood"
                    />
                    {formErrors.phone && (
                      <p className="text-xs text-red-700 mt-1">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="extra-note"
                    className="block text-xs font-medium text-charcoal/75 mb-1.5"
                  >
                    메시지 카드 문구 및 추가 요청사항 (선택)
                  </label>
                  <input
                    id="extra-note"
                    type="text"
                    placeholder="예: 생일 축하 메시지 카드, 차량 차종(트렁크 프로포즈 시) 등"
                    value={extraNote}
                    onChange={(e) => {
                      setExtraNote(e.target.value);
                      setLatestConfirmed(null);
                    }}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-taupe bg-white text-base sm:text-sm text-charcoal focus:outline-none focus:border-wood"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Live Summary, Booking Submit & Inquiry Messenger */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start flex flex-col justify-between bg-sand rounded-2xl p-4 sm:p-6 border border-taupe">
              <div className="space-y-5">
                {latestConfirmed ? (
                  <div className="p-5 rounded-2xl bg-sage-light border border-sage/35 space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-wood">
                          예약 신청이 접수되었습니다
                        </p>
                        <p className="text-xs text-charcoal/75 mt-1 tabular-nums">
                          접수번호: <strong>{latestConfirmed.id}</strong>
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-charcoal/80 leading-relaxed">
                      아래 생성된 예약 문의서를 복사하여 카카오톡·인스타 DM 또는
                      문자로 보내주시면 사장님 확인 후 최종 안내를 드립니다.
                    </p>
                    {latestConfirmed.unmannedPickup && (
                      <div className="pt-2 border-t border-sage/25 flex items-start gap-2 text-xs text-wood">
                        <KeyRound className="w-4 h-4 shrink-0 mt-0.5 text-sage" />
                        <span>
                          무인픽업 선택 시 당일 픽업 전 안내 문자로 픽업함
                          비밀번호를 발송해 드립니다.
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-white border border-taupe space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-sage uppercase tracking-wider">
                        Reservation Summary
                      </span>
                      <span className="text-xs text-charcoal/65 tabular-nums">
                        {unmannedPickup ? '24시 무인픽업' : '매장 방문 픽업'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 pt-1">
                      <h3 className="font-serif-kr text-lg font-semibold text-wood">
                        {selectedItem.name}
                      </h3>
                      <span className="text-base font-semibold text-wood tabular-nums whitespace-nowrap">
                        {selectedItem.priceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal/75 tabular-nums">
                      {pickupDate || '날짜 미정'} · {pickupTime} ·{' '}
                      {selectedPalette.label}
                    </p>
                    <div className="pt-2.5 border-t border-taupe/60 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-sage">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{availabilityBanner.badgeText}</span>
                      </span>
                      <span className="text-wood font-semibold tabular-nums">
                        {availabilityBanner.headline}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-wood uppercase tracking-wider">
                      예약 문의서 미리보기
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onCopyText(
                          generatedInquiryText,
                          '예약 문의서가 복사되었습니다.'
                        )
                      }
                      className="text-xs font-medium text-wood hover:text-wood-dark inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>텍스트 복사</span>
                    </button>
                  </div>
                  <textarea
                    readOnly
                    rows={8}
                    value={generatedInquiryText}
                    aria-label="자동 생성된 예약 문의서"
                    className="w-full p-3.5 sm:p-4 rounded-xl bg-white border border-taupe text-sm text-charcoal leading-relaxed focus:outline-none resize-none font-sans"
                  />
                </div>
              </div>

              <div className="space-y-3 mt-5 sm:mt-6">
                <button
                  type="submit"
                  className="w-full min-h-[50px] py-3.5 px-5 rounded-xl bg-wood hover:bg-wood-dark text-white font-medium text-sm sm:text-base transition-colors shadow-sm flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wood focus-visible:ring-offset-2"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>
                    {latestConfirmed ? '새 예약 추가 접수하기' : '예약 신청 확정하기'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onCopyText(
                      generatedInquiryText,
                      '예약 문의서가 복사되었습니다. 상담 채널에 붙여넣기 해주세요.'
                    )
                  }
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-cream border border-taupe text-wood font-medium text-xs sm:text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  <span>문의서만 복사해서 바로 상담하기</span>
                </button>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <a
                    href={STORE_INFO.kakaoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      onCopyText(
                        generatedInquiryText,
                        '문의서가 복사되었습니다. 카카오톡에 붙여넣기 해주세요.'
                      )
                    }
                    className="min-h-[44px] py-2.5 px-2 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] font-medium text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>카카오톡</span>
                  </a>
                  <a
                    href={STORE_INFO.naverTalkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      onCopyText(
                        generatedInquiryText,
                        '문의서가 복사되었습니다. 네이버 톡톡에 붙여넣기 해주세요.'
                      )
                    }
                    className="min-h-[44px] py-2.5 px-2 rounded-xl bg-[#03C75A] hover:bg-[#02b350] text-white font-medium text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>네이버 톡톡</span>
                  </a>
                  <a
                    href={STORE_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      onCopyText(
                        generatedInquiryText,
                        '문의서가 복사되었습니다. 인스타그램 DM으로 보내주세요.'
                      )
                    }
                    className="min-h-[44px] py-2.5 px-2 rounded-xl bg-white hover:bg-cream border border-taupe text-wood font-medium text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>인스타 DM</span>
                  </a>
                  <a
                    href={`sms:${STORE_INFO.phone}`}
                    onClick={() =>
                      onCopyText(
                        generatedInquiryText,
                        '문의서가 복사되었습니다. 문자 창에 붙여넣기 해주세요.'
                      )
                    }
                    className="min-h-[44px] py-2.5 px-2 rounded-xl bg-white hover:bg-cream border border-taupe text-wood font-medium text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>문자</span>
                  </a>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* Lookup / My Reservations Mode */
          <div className="bg-cream p-4 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl border border-taupe shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-taupe">
              <div>
                <h3 className="font-serif-kr text-xl font-semibold text-wood">
                  접수된 내 예약 내역
                </h3>
                <p className="text-xs sm:text-sm text-charcoal/70 mt-1">
                  예약 번호나 성함, 연락처로 검색하거나 픽업 시간을 변경할 수
                  있습니다.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="예약번호, 성함, 상품명 검색"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-taupe bg-white text-base sm:text-sm text-charcoal focus:outline-none focus:border-wood"
                />
              </div>
            </div>

            {filteredReservations.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <Sparkles className="w-8 h-8 text-sage mx-auto" strokeWidth={1.5} />
                <div className="space-y-1">
                  <p className="font-serif-kr text-lg text-wood">
                    {reservations.length === 0
                      ? '아직 접수된 예약 내역이 없습니다'
                      : '검색어와 일치하는 예약이 없습니다'}
                  </p>
                  <p className="text-xs sm:text-sm text-charcoal/65">
                    새 예약 신청 탭에서 원하시는 꽃다발이나 프로포즈 예약을 간편하게
                    등록해 보세요.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMode('create')}
                  className="px-6 py-3 rounded-full bg-wood hover:bg-wood-dark text-white text-sm font-medium transition-colors"
                >
                  새 예약 신청하기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReservations.map((record) => {
                  const isCancelled = record.status === 'cancelled';
                  const isEditing = editingId === record.id;
                  const isConfirmingCancel = confirmCancelId === record.id;

                  return (
                    <article
                      key={record.id}
                      className={`p-4 sm:p-6 rounded-2xl border transition-colors flex flex-col justify-between gap-4 ${
                        isCancelled
                          ? 'bg-sand/50 border-taupe/70 opacity-80'
                          : 'bg-white border-taupe'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-charcoal/65 tabular-nums">
                            {record.id} · {record.createdAt} 접수
                          </span>
                          <span
                            className={`font-semibold ${
                              isCancelled ? 'text-charcoal/55' : 'text-sage'
                            }`}
                          >
                            {isCancelled ? '예약 취소됨' : '예약 접수 완료'}
                          </span>
                        </div>

                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-serif-kr text-base sm:text-lg font-semibold text-wood">
                            {record.itemName}
                          </h4>
                          <span className="text-sm font-semibold text-wood tabular-nums whitespace-nowrap">
                            {record.priceLabel}
                          </span>
                        </div>

                        <div className="text-xs sm:text-sm text-charcoal/80 space-y-1">
                          <p className="tabular-nums">
                            픽업 일시: <strong>{record.pickupDate}</strong>{' '}
                            {record.pickupTime}
                            {record.unmannedPickup ? ' · 무인픽업' : ' · 매장 픽업'}
                          </p>
                          <p>선호 색감: {record.colorTone}</p>
                          <p className="tabular-nums">
                            예약자: {record.customerName} ({record.customerPhone})
                          </p>
                          {record.note !== '없음' && (
                            <p className="text-charcoal/70">요청: {record.note}</p>
                          )}
                        </div>

                        {isEditing && (
                          <div className="p-3 rounded-xl bg-sand flex flex-wrap items-center gap-2">
                            <input
                              type="time"
                              value={editTime}
                              onChange={(e) => setEditTime(e.target.value)}
                              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-taupe bg-white text-base sm:text-sm tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveTimeEdit(record.id)}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-wood text-white text-xs font-medium"
                            >
                              저장
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-white border border-taupe text-xs text-charcoal"
                            >
                              닫기
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-taupe/60 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onCopyText(
                              formatRecordForCopy(record),
                              '예약 내역이 복사되었습니다.'
                            )
                          }
                          className="min-h-[40px] px-3 py-2 rounded-lg bg-sand hover:bg-taupe text-wood text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>문의서 복사</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {!isCancelled && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(record.id);
                                  setEditTime(record.pickupTime);
                                }}
                                className="min-h-[40px] px-3 py-2 rounded-lg border border-taupe hover:border-wood text-xs font-medium text-charcoal transition-colors"
                              >
                                시간 변경
                              </button>

                              {isConfirmingCancel ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCancelReservation(record.id)
                                  }
                                  className="min-h-[40px] px-3 py-2 rounded-lg bg-red-700 text-white text-xs font-medium"
                                >
                                  취소 확정
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(record.id)}
                                  className="min-h-[40px] px-3 py-2 rounded-lg border border-taupe hover:border-red-700 text-xs font-medium text-charcoal/75 hover:text-red-700 transition-colors"
                                >
                                  예약 취소
                                </button>
                              )}
                            </>
                          )}

                          {isCancelled && (
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(record.id)}
                              aria-label="취소된 예약 내역 삭제"
                              className="min-h-[40px] min-w-[40px] p-2 rounded-lg border border-taupe text-charcoal/60 hover:text-red-700 hover:border-red-700 transition-colors flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
