import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'wouter';
import {
  CheckCircle2,
  Minus,
  Moon,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  Sun,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import {
  CURRENCY_CONFIG,
  CurrencyCode,
  MARKET_EXTERNAL_DEAL_BENCHMARKS,
  MARKET_HERO_IMAGE,
  MARKET_PRODUCTS,
  MARKET_SUBCATEGORIES,
  MarketDivision,
  MarketProduct,
  MarketSubcategory,
  formatMarketPrice,
} from '../data/marketplaceData';
import { MarketProductVisual } from './MarketProductVisual';
import { MihwarBrandIcon } from './MihwarBrandIcon';
import { PlatformLauncherBar, PlatformMode } from './PlatformLauncherBar';
import { PWAInstallButton } from './PWAInstallButton';

interface CartItem {
  productId: string;
  quantity: number;
  useCohortRate: boolean;
}

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  paymentMethod: string;
  totalFormatted: string;
  itemCount: number;
}

interface MarketplaceHubProps {
  onSwitchMode: (mode: PlatformMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  initialDivision?: MarketDivision;
  onJumpToThanawiyaCountry?: (country: 'egypt' | 'ksa' | 'uae') => void;
}

const CART_STORAGE_KEY = 'mihwar_market_cart_v1';

function readCartStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const MarketplaceHub: React.FC<MarketplaceHubProps> = ({
  onSwitchMode,
  isDark,
  onToggleTheme,
  initialDivision = 'all',
  onJumpToThanawiyaCountry,
}) => {
  const [division, setDivision] = useState<MarketDivision>(initialDivision);
  const [subcategory, setSubcategory] = useState<MarketSubcategory>('all');
  const [currency, setCurrency] = useState<CurrencyCode>('EGP');
  const [searchQuery, setSearchQuery] = useState('');
  const [cohortPricingView, setCohortPricingView] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readCartStorage());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MarketProduct | null>(
    null
  );
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  // Checkout state inside drawer
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'cohort'>('cod');
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );

  useEffect(() => {
    setDivision(initialDivision);
    setSubcategory('all');
  }, [initialDivision]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  const visibleSubcategories = useMemo(() => {
    if (division === 'all') return MARKET_SUBCATEGORIES;
    return MARKET_SUBCATEGORIES.filter(
      (s) => s.id === 'all' || s.division === division
    );
  }, [division]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MARKET_PRODUCTS.filter((p) => {
      if (division !== 'all' && p.division !== division) return false;
      if (subcategory !== 'all' && p.subcategory !== subcategory) return false;
      if (!q) return true;
      return (
        p.titleAr.toLowerCase().includes(q) ||
        p.subtitleAr.toLowerCase().includes(q) ||
        p.categoryLabelAr.toLowerCase().includes(q) ||
        p.descriptionAr.toLowerCase().includes(q)
      );
    });
  }, [division, subcategory, searchQuery]);

  const totalCartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const product = MARKET_PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        const unitPriceEgp =
          entry.useCohortRate && product.cohortPriceEgp
            ? product.cohortPriceEgp
            : product.priceEgp;
        return {
          ...entry,
          product,
          unitPriceEgp,
          lineTotalEgp: unitPriceEgp * entry.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart]);

  const subtotalEgp = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.lineTotalEgp, 0),
    [cartDetails]
  );

  const freeShippingThresholdEgp = 2500;
  const qualifiesFreeShipping = subtotalEgp >= freeShippingThresholdEgp;
  const shippingEgp = subtotalEgp === 0 || qualifiesFreeShipping ? 0 : 120;
  const grandTotalEgp = subtotalEgp + shippingEgp;

  const handleAddToCart = (product: MarketProduct, useCohort?: boolean) => {
    const shouldUseCohort =
      Boolean(useCohort ?? cohortPricingView) && Boolean(product.cohortPriceEgp);
    const defaultQty = shouldUseCohort ? 5 : 1;

    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.productId === product.id &&
          item.useCohortRate === shouldUseCohort
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id &&
          item.useCohortRate === shouldUseCohort
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: defaultQty,
          useCohortRate: shouldUseCohort,
        },
      ];
    });

    setConfirmedOrder(null);
    setAddedFeedbackId(product.id);
    window.setTimeout(() => {
      setAddedFeedbackId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  const handleUpdateQty = (
    productId: string,
    useCohortRate: boolean,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.useCohortRate === useCohortRate
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, useCohortRate: boolean) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.useCohortRate === useCohortRate)
      )
    );
  };

  const handleDivisionSelect = (nextDiv: MarketDivision) => {
    setDivision(nextDiv);
    setSubcategory('all');
    const el = document.getElementById('market-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0) return;
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerCity.trim() ||
      !customerAddress.trim()
    ) {
      setCheckoutError('يرجى استكمال الاسم ورقم الهاتف والمدينة وعنوان التوصيل.');
      return;
    }
    setCheckoutError('');
    const orderNum = `MH-${Math.floor(100000 + Math.random() * 899999)}`;
    const paymentLabel =
      paymentMethod === 'cod'
        ? 'الدفع عند الاستلام (COD)'
        : 'فاتورة دفعة كلية / مجموعة';

    setConfirmedOrder({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      city: customerCity.trim(),
      paymentMethod: paymentLabel,
      totalFormatted: formatMarketPrice(grandTotalEgp, currency),
      itemCount: totalCartCount,
    });
    setCart([]);
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#12363E] dark:bg-[#081418] dark:text-[#E5F2F3] transition-colors duration-200"
    >
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="no-print sticky top-0 z-40 border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF8F2]/95 dark:bg-[#0B1B21]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 sm:gap-8">
          {/* Zone 1: Brand Home Icon */}
          <button
            type="button"
            onClick={() => onSwitchMode('literary')}
            className="inline-flex items-center gap-2.5 text-[#084F5A] dark:text-[#E5F2F3] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MihwarBrandIcon className="w-9 h-9" />
            <span className="font-editorial font-bold text-2xl tracking-tight">
              مِحور
            </span>
          </button>

          {/* Zone 2: Clean Store Navigation Links */}
          <nav
            aria-label="أقسام سوق مِحور"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-[#143D46] dark:text-[#CBE6EA]"
          >
            <button
              type="button"
              onClick={() => handleDivisionSelect('all')}
              className={`hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                division === 'all'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE] underline underline-offset-8'
                  : ''
              }`}
            >
              كل المتجر
            </button>
            <button
              type="button"
              onClick={() => handleDivisionSelect('agritech')}
              className={`hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                division === 'agritech'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE] underline underline-offset-8'
                  : ''
              }`}
            >
              سوق الأجريتك
            </button>
            <button
              type="button"
              onClick={() => handleDivisionSelect('students')}
              className={`hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                division === 'students'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE] underline underline-offset-8'
                  : ''
              }`}
            >
              الطلبة والمستلزمات التعليمية
            </button>
            <button
              type="button"
              onClick={() => handleDivisionSelect('bundles')}
              className={`hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                division === 'bundles'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE] underline underline-offset-8'
                  : ''
              }`}
            >
              باقات الكليات والاشتراكات
            </button>
          </nav>

          <Link href="/marketplace/requests" className="hidden lg:inline-flex rounded-lg border border-[#0B6E7A] px-3 py-2 text-xs font-extrabold text-[#0B6E7A] hover:bg-[#E7F3F1] dark:text-[#7AD7DC] dark:border-[#28616A]">
            تسجيل بائع / طلب منتج
          </Link>
          {/* Zone 3: PWA Install Button + Theme Toggle + Cart Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="w-10 h-10 rounded-lg border border-[#CFE4E6] dark:border-[#1E404C] bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-[#7AD7DC] inline-flex items-center justify-center cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>السلة</span>
              <span className="px-1.5 py-0.5 rounded bg-white/20 text-white tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <PlatformLauncherBar
        currentMode="marketplace"
        onSwitchMode={onSwitchMode}
        onJumpToThanawiyaCountry={onJumpToThanawiyaCountry}
        onJumpToMarketDivision={(div) => handleDivisionSelect(div)}
      />

      <main className="flex-1">
        {/* Storefront Hero Campaign */}
        <section className="border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-gradient-to-l from-[#FFFFFF] via-[#FAF7F0] to-[#E6F7F7] dark:from-[#0B1B21] dark:via-[#081418] dark:to-[#0C252D]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-3.5">
                  <div className="text-xs sm:text-sm font-extrabold text-[#0F766E] dark:text-[#5EEAD4]">
                    سوق مِحور المتكامل · الشحن لمصر والسعودية والإمارات
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-[#084F5A] dark:text-white leading-tight text-balance">
                    السوق الزراعي والتقنيات الحديثة وسوق مستلزمات الطلبة والتعليم
                  </h1>
                  <p className="text-base sm:text-lg text-[#1D4B54] dark:text-[#C5E4E8] leading-relaxed">
                    من أنظمة الزراعة المائية والاستزراع السمكي المنزلي وزراعة الأسطح
                    وأجهزة قياس المياه (pH / EC / الملوحة) والتربة (NPK)، إلى أدوات
                    الإعدادية والثانوية والهندسة والأدوات الشمعية لطلاب الطب — بأسعار
                    خاصة لباقات الكلية الواحدة والاشتراكات.
                  </p>
                </div>

                {/* Storefront Division Quick Entry */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDivisionSelect('agritech')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-extrabold rounded-xl bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>السوق الزراعي والتقنيات الحديثة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDivisionSelect('students')}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-extrabold rounded-xl bg-white dark:bg-[#0E2027] border border-[#2CB1B8] dark:border-[#38B6BE] text-[#084F5A] dark:text-[#7AD7DC] hover:bg-[#E6F7F7] dark:hover:bg-[#13333D] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>سوق الطلبة والمستلزمات التعليمية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDivisionSelect('bundles')}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-extrabold rounded-xl bg-[#FEF3C7] dark:bg-[#362712] border border-[#F59E0B]/60 text-[#92400E] dark:text-[#FCD34D] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <span>باقات الكلية الواحدة والاشتراكات</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full min-h-[220px] rounded-2xl overflow-hidden border border-[#CFE4E6] dark:border-[#1E404C] bg-[#EAF6F6] dark:bg-[#0E2027] shadow-sm">
                  <img
                    src={MARKET_HERO_IMAGE}
                    alt="أنظمة الزراعة المائية والأسماك وزراعة الأسطح المنزلية"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Two-market expansion roadmap */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
          <div className="rounded-2xl border border-[#D5E6E7] dark:border-[#1B3A44] bg-white dark:bg-[#0E2027] p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
              <div>
                <div className="text-xs font-extrabold text-[#0F766E] dark:text-[#5EEAD4]">مساران واضحان داخل سوق محور</div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#084F5A] dark:text-white mt-1">سوقان متخصصان تحت منصة واحدة</h2>
                <p className="text-sm text-[#557078] dark:text-[#A9C9CE] mt-2">نوسّع التشكيلة تدريجيًا مع اعتماد الموردين والمنتجات قبل عرضها للبيع.</p>
              </div>
              <span className="text-xs font-bold rounded-full px-3 py-2 bg-[#EAF6F1] text-[#176345] dark:bg-[#12352C] dark:text-[#8CE0B8]">التوسع على مراحل</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#D7E9DC] bg-[#F5FAF6] dark:bg-[#10251F] dark:border-[#244A3A] p-4">
                <div className="font-extrabold text-[#176345] dark:text-[#8CE0B8] mb-2">السوق الزراعي والتقنيات الحديثة</div>
                <p className="text-sm leading-6 text-[#45665A] dark:text-[#B8D7C9]">معدات وأدوات زراعية، أنظمة ري وتنقيط، بذور، أسمدة ومدخلات زراعية، أجهزة قياس واستشعار، وقطع غيار وصيانة.</p>
                <div className="text-xs font-bold text-[#527466] dark:text-[#A4C8B7] mt-3">المعروض حاليًا: الزراعة المائية، الاستزراع المنزلي، أجهزة القياس، وبعض مستلزمات الزراعة.</div>
              </div>
              <div className="rounded-xl border border-[#D6E7EC] bg-[#F3F9FA] dark:bg-[#10232A] dark:border-[#244954] p-4">
                <div className="font-extrabold text-[#0B6875] dark:text-[#7AD7DC] mb-2">سوق الطلبة والمستلزمات التعليمية</div>
                <p className="text-sm leading-6 text-[#45636A] dark:text-[#B8D5D9]">كتب ومراجع، أدوات مكتبية، حقائب، أدوات مدرسية وجامعية، حاسبات وإلكترونيات تعليمية، ومستلزمات الهندسة والطب.</p>
                <div className="text-xs font-bold text-[#527078] dark:text-[#A4C8CE] mt-3">المعروض حاليًا: باقات مدرسية وأدوات هندسية وطبية مختارة.</div>
              </div>
            </div>
            <p className="text-xs leading-6 text-[#7A6A4B] dark:text-[#D9C79E] mt-4">تنبيه: أقسام الموردين وطلبات الشراء والبيع الفعلي تحتاج ربطًا خلفيًا واعتماد حسابات البائعين؛ لا نعرضها كخدمة مفعّلة قبل اكتمالها. الدفع الإلكتروني مؤجل للمرحلة الأخيرة.</p>
          </div>
        </section>

        {/* Catalog Controls Bar: Search, Divisions, Currency, Group Bundle Pricing */}
        <section
          id="market-catalog"
          className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
        >
          <div className="bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Division Segmented Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EFF6F6] dark:bg-[#112A32]">
                {(
                  [
                    ['all', 'كل المنتجات (14)'],
                    ['agritech', 'السوق الزراعي والتقنيات الحديثة'],
                    ['students', 'سوق الطلبة والمستلزمات التعليمية'],
                    ['bundles', 'باقات الكلية والاشتراكات'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDivision(key);
                      setSubcategory('all');
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      division === key
                        ? 'bg-[#0B6E7A] text-white shadow-xs'
                        : 'text-[#274F57] dark:text-[#B4D3D8] hover:text-[#084F5A] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Currency & Cohort Toggle */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCohortPricingView((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    cohortPricingView
                      ? 'bg-[#FEF3C7] dark:bg-[#362712] border-[#F59E0B] text-[#92400E] dark:text-[#FCD34D]'
                      : 'bg-[#FAF7F0] dark:bg-[#112A32] border-[#CFE4E6] dark:border-[#244954] text-[#274F57] dark:text-[#B4D3D8]'
                  }`}
                >
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {cohortPricingView
                      ? 'مفعّل: أسعار مجموعات الكلية (5+)'
                      : 'عرض أسعار مجموعات الكلية (5+)'}
                  </span>
                </button>

                <div
                  aria-label="عملة العرض"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFF6F6] dark:bg-[#112A32]"
                >
                  {(['EGP', 'SAR', 'AED'] as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                        currency === code
                          ? 'bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#7AD7DC] shadow-xs'
                          : 'text-[#35565E] dark:text-[#9FC2C7]'
                      }`}
                    >
                      {CURRENCY_CONFIG[code].labelAr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Subcategories & Search Input */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#E6F1F1] dark:border-[#1B3A44]">
              <div className="flex flex-wrap items-center gap-2">
                {visibleSubcategories.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSubcategory(sub.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      subcategory === sub.id
                        ? 'bg-[#E3F6F7] dark:bg-[#133843] text-[#084F5A] dark:text-[#7AD7DC] border border-[#2CB1B8]'
                        : 'bg-[#FAF7F0] dark:bg-[#0B1B21] text-[#35565E] dark:text-[#B4D3D8] border border-[#E2EEEE] dark:border-[#1E3E48] hover:border-[#2CB1B8]'
                    }`}
                  >
                    {sub.labelAr}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-80 shrink-0">
                <Search
                  className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث: pH، NPK، استزراع سمكي، شمعي..."
                  aria-label="ابحث في منتجات سوق مِحور"
                  className="w-full rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] pr-9 pl-8 py-2 text-sm text-[#12363E] dark:text-white placeholder:text-[#5A7A82] focus:outline-2 focus:outline-[#0B6E7A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#4C7179] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3-Column Storefront Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-3">
              <p className="text-lg font-bold text-[#084F5A] dark:text-white">
                لا توجد منتجات مطابقة لبحثك الحالي
              </p>
              <button
                type="button"
                onClick={() => {
                  setDivision('all');
                  setSubcategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-[#0B6E7A] text-white text-sm font-bold cursor-pointer"
              >
                عرض كل منتجات السوق
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const showCohort =
                  cohortPricingView && Boolean(product.cohortPriceEgp);
                const activePrice = showCohort
                  ? (product.cohortPriceEgp ?? product.priceEgp)
                  : product.priceEgp;
                const isAdded = addedFeedbackId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Product Visual (4:3) */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="w-full aspect-[4/3] bg-[#F3F8F8] dark:bg-[#112A32] overflow-hidden block cursor-pointer"
                      >
                        <MarketProductVisual
                          product={product}
                          className="transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </button>

                      <div className="p-5 space-y-2.5">
                        {/* Quiet 1-line unboxed metadata */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#35565E] dark:text-[#9FC2C7]">
                          <span className="text-[#0B6E7A] dark:text-[#56C8CE]">
                            {product.categoryLabelAr}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{product.sku}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#047857] dark:text-[#6EE7B7]">
                            {product.stockStatus}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-right block w-full cursor-pointer"
                        >
                          <h2 className="text-base sm:text-lg font-extrabold text-[#084F5A] dark:text-white leading-snug group-hover:text-[#0B6E7A] dark:group-hover:text-[#7AD7DC]">
                            {product.titleAr}
                          </h2>
                        </button>

                        <p className="text-sm text-[#274F57] dark:text-[#B4D3D8] leading-relaxed line-clamp-2">
                          {product.subtitleAr}
                        </p>

                        {product.marketBenchmarkNote && (
                          <div className="text-xs font-semibold text-[#047857] dark:text-[#6EE7B7]">
                            ★ {product.marketBenchmarkNote}
                          </div>
                        )}

                        {product.cohortPriceEgp && (
                          <div className="text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                            ◆ {product.cohortLabel}:{' '}
                            <span className="tabular-nums">
                              {formatMarketPrice(product.cohortPriceEgp, currency)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price Baseline & Action Row */}
                    <div className="px-5 pb-5 pt-3 border-t border-[#E6F1F1] dark:border-[#1B3A44] space-y-3">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-medium text-[#4C6D75] dark:text-[#8EB3B9]">
                            <span>
                              {showCohort ? 'سعر المجموعة للوحدة' : product.unitLabel}
                            </span>
                            {product.discountPercent && !showCohort && (
                              <span className="font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                                · خصم {product.discountPercent}%
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-extrabold text-[#084F5A] dark:text-white tabular-nums">
                              {formatMarketPrice(activePrice, currency)}
                            </span>
                            {product.originalPriceEgp && (
                              <span className="text-xs line-through text-[#6E8D94] tabular-nums">
                                {formatMarketPrice(
                                  product.originalPriceEgp,
                                  currency
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-xs font-bold text-[#92400E] dark:text-[#FCD34D] tabular-nums">
                          <Star
                            className="w-3.5 h-3.5 fill-current"
                            aria-hidden="true"
                          />
                          <span>{product.rating}</span>
                          <span className="text-[#5A7A82] dark:text-[#8EB3B9] font-normal">
                            ({product.reviewCount})
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-extrabold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                            isAdded
                              ? 'bg-[#059669] text-white'
                              : 'bg-[#0B6E7A] text-white hover:bg-[#085964]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>تمت الإضافة للسلة</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              <span>
                                {showCohort ? 'أضف عرض المجموعة (5+)' : 'أضف للسلة'}
                              </span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="px-3.5 py-2.5 text-xs sm:text-sm font-bold rounded-xl border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#E5F2F3] hover:border-[#2CB1B8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          المواصفات
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* External Marketplace Deal Comparison Benchmarks (Amazon · Noon · Jumia) */}
          <section className="rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                  مقارنة أسعار السوق الحقيقية (أمازون · نون · جوميا)
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#084F5A] dark:text-white">
                  أقوى عروض المدارس والهندسة والأجريتك مقارنة بالمتاجر الكبرى
                </h2>
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#35565E] dark:text-[#9FC2C7]">
                نرصد عروض المتاجر ونجمعها في باقة أوفر للطالب والمزارع
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MARKET_EXTERNAL_DEAL_BENCHMARKS.map((deal) => {
                const targetProduct = MARKET_PRODUCTS.find(
                  (p) => p.id === deal.targetProductId
                );
                return (
                  <div
                    key={deal.id}
                    className="p-4 rounded-xl bg-[#FAF7F0] dark:bg-[#0B1B21] border border-[#DCEBEB] dark:border-[#1E404C] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold text-[#0B6E7A] dark:text-[#56C8CE]">
                        {deal.categoryAr} · {deal.savingLabelAr}
                      </div>
                      <h3 className="text-sm font-extrabold text-[#084F5A] dark:text-white leading-snug">
                        {deal.titleAr}
                      </h3>
                      <p className="text-xs text-[#4C6D75] dark:text-[#9FC2C7]">
                        {deal.sourceLabel}
                      </p>
                      <p className="text-xs line-through text-[#6E8D94] tabular-nums">
                        {deal.externalMarketRangeAr}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#E2EEEE] dark:border-[#1B3A44] flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                        {formatMarketPrice(deal.mihwarOfferEgp, currency)}
                      </span>
                      {targetProduct && (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(targetProduct)}
                          className="px-3 py-1.5 rounded-lg bg-[#0B6E7A] text-white text-xs font-extrabold hover:bg-[#085964] cursor-pointer whitespace-nowrap"
                        >
                          أضف بالعرض
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Dedicated College & Subscription Combo Highlight Bar */}
          <section className="rounded-2xl bg-gradient-to-l from-[#E6F7F7] via-[#FAF7F0] to-[#FEF3C7]/45 dark:from-[#0E2830] dark:via-[#0E2027] dark:to-[#292012] border border-[#BFE0E2] dark:border-[#214550] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs sm:text-sm font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                عروض الدفعات والكليات الواحدة والاشتراكات المدمجة
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#084F5A] dark:text-white">
                تجهّز لكلية واحدة أو لمشروع مزرعتك؟ اطلب باقة المجموعة أو اشتراك مِحور بلس بخصم فوري
              </h2>
              <p className="text-sm sm:text-base text-[#274F57] dark:text-[#C5E4E8] leading-relaxed">
                عند طلب 5 أطقم فأكثر لطلاب كلية واحدة (طب، طب أسنان، هندسة، زراعة، أو ثانوية) يتم
                تفعيل سعر الدفعة والشحن المجاني لنقطة الكلية أو المدرسة، مع اشتراك المنصة المدمج.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCohortPricingView(true);
                  handleDivisionSelect('bundles');
                }}
                className="px-5 py-3 rounded-xl bg-[#0B6E7A] text-white text-sm font-extrabold hover:bg-[#085964] transition-colors cursor-pointer whitespace-nowrap"
              >
                عرض باقات الكليات والاشتراكات
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-4 py-3 rounded-xl bg-white dark:bg-[#0E2027] border border-[#0B6E7A] text-[#084F5A] dark:text-[#7AD7DC] text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                مراجعة السلة ({totalCartCount})
              </button>
            </div>
          </section>
        </section>
      </main>

      {/* Product Detail / Specs Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.titleAr}
          className="fixed inset-0 z-50 bg-[#06242A]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl bg-[#FAF7F0] dark:bg-[#081418] rounded-2xl border border-[#CFE4E6] dark:border-[#1E404C] overflow-hidden max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-white dark:bg-[#0E2027]">
              <div className="text-sm font-extrabold text-[#0B6E7A] dark:text-[#56C8CE]">
                {selectedProduct.categoryLabelAr} · {selectedProduct.sku}
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="إغلاق تفاصيل المنتج"
                className="w-9 h-9 rounded-lg border border-[#CFE4E6] dark:border-[#244954] inline-flex items-center justify-center text-[#084F5A] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#CFE4E6] dark:border-[#1B3A44] bg-white dark:bg-[#0E2027]">
                  <MarketProductVisual product={selectedProduct} />
                </div>
                {selectedProduct.linkedPlatformBenefit && (
                  <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F352A] border border-[#A7F3D0] dark:border-[#1E6B52] text-xs sm:text-sm font-bold text-[#047857] dark:text-[#6EE7B7]">
                    ★ ميزة المنصة: {selectedProduct.linkedPlatformBenefit}
                  </div>
                )}
              </div>

              <div className="md:col-span-7 space-y-4">
                <h2 className="text-xl font-extrabold text-[#084F5A] dark:text-white leading-snug">
                  {selectedProduct.titleAr}
                </h2>
                <p className="text-sm text-[#274F57] dark:text-[#C5E4E8] leading-relaxed">
                  {selectedProduct.descriptionAr}
                </p>

                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-[#084F5A] dark:text-[#7AD7DC]">
                    المواصفات والمحتويات
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#173038] dark:text-[#D5ECEE]">
                    {selectedProduct.specs.map((spec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#059669] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#DCEBEB] dark:border-[#1B3A44] space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <div className="text-xs text-[#4C6D75] dark:text-[#8EB3B9]">
                        السعر الفردي ({selectedProduct.unitLabel})
                      </div>
                      <div className="text-2xl font-extrabold text-[#084F5A] dark:text-white tabular-nums">
                        {formatMarketPrice(selectedProduct.priceEgp, currency)}
                      </div>
                    </div>

                    {selectedProduct.cohortPriceEgp && (
                      <div className="text-left">
                        <div className="text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                          {selectedProduct.cohortLabel}
                        </div>
                        <div className="text-xl font-extrabold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                          {formatMarketPrice(
                            selectedProduct.cohortPriceEgp,
                            currency
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        handleAddToCart(selectedProduct, false);
                        setSelectedProduct(null);
                        setIsCartOpen(true);
                      }}
                      className="flex-1 px-4 py-3 rounded-xl bg-[#0B6E7A] text-white text-sm font-extrabold hover:bg-[#085964] cursor-pointer whitespace-nowrap"
                    >
                      أضف قطعة واحدة للسلة
                    </button>

                    {selectedProduct.cohortPriceEgp && (
                      <button
                        type="button"
                        onClick={() => {
                          handleAddToCart(selectedProduct, true);
                          setSelectedProduct(null);
                          setIsCartOpen(true);
                        }}
                        className="px-4 py-3 rounded-xl bg-[#FEF3C7] dark:bg-[#362712] border border-[#F59E0B] text-[#92400E] dark:text-[#FCD34D] text-sm font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        اطلب عرض الدفعة (5 قطع)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Checkout Drawer */}
      {isCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="سلة مشتريات سوق مِحور"
          className="fixed inset-0 z-50 bg-[#06242A]/60 backdrop-blur-xs flex justify-end"
        >
          <div className="w-full max-w-lg bg-[#FAF7F0] dark:bg-[#081418] h-full overflow-y-auto border-r border-[#CFE4E6] dark:border-[#1B3A44] flex flex-col justify-between shadow-2xl">
            <div className="p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#D5E6E7] dark:border-[#1B3A44] pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#0B6E7A] dark:text-[#56C8CE]" />
                  <h2 className="text-lg font-extrabold text-[#084F5A] dark:text-white">
                    سلة التسوق ({totalCartCount})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="إغلاق السلة"
                  className="w-9 h-9 rounded-lg border border-[#CFE4E6] dark:border-[#244954] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              {!confirmedOrder && (
                <div className="p-3.5 rounded-xl bg-[#EBF7F7] dark:bg-[#112E37] border border-[#BFE0E2] dark:border-[#1E404C] flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#084F5A] dark:text-[#C5E4E8]">
                  <Truck className="w-5 h-5 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0" />
                  <span>
                    {qualifiesFreeShipping
                      ? 'مبروك! طلبك مؤهل للشحن المجاني السريع.'
                      : `أضف بقيمة ${formatMarketPrice(
                          freeShippingThresholdEgp - subtotalEgp,
                          currency
                        )} للحصول على الشحن المجاني.`}
                  </span>
                </div>
              )}

              {/* Order Confirmation Receipt */}
              {confirmedOrder ? (
                <div className="p-6 rounded-2xl bg-[#ECFDF5] dark:bg-[#0F352A] border-2 border-[#10B981] space-y-3">
                  <div className="flex items-center gap-2 text-[#047857] dark:text-[#6EE7B7] font-extrabold text-lg">
                    <PackageCheck className="w-6 h-6" />
                    <span>تم تجهيز ملخص الطلب {confirmedOrder.orderNumber}</span>
                  </div>
                  <p className="text-sm text-[#064E3B] dark:text-[#CBE6DC] leading-relaxed">
                    شكرًا لك يا {confirmedOrder.customerName}. هذا ملخص محلي لطلبك المكوّن من (
                    {confirmedOrder.itemCount} قطعة) إلى {confirmedOrder.city}. طريقة الدفع المختارة: {confirmedOrder.paymentMethod}. لم يتم إرسال الطلب أو بدء الشحن.
                  </p>
                  <div className="text-base font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                    إجمالي تقديري: {confirmedOrder.totalFormatted}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      setIsCartOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#059669] text-white text-sm font-bold cursor-pointer"
                  >
                    متابعة التسوق
                  </button>
                </div>
              ) : cartDetails.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-base font-bold text-[#35565E] dark:text-[#9FC2C7]">
                    سلة المشتريات فارغة حاليًا
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="px-4 py-2 rounded-lg bg-[#0B6E7A] text-white text-sm font-bold cursor-pointer"
                  >
                    تصفّح المنتجات والباقات
                  </button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cartDetails.map((item) => (
                      <li
                        key={`${item.productId}-${item.useCohortRate}`}
                        className="p-3.5 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] flex gap-3"
                      >
                        <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-[#DCEBEB] dark:border-[#1E404C]">
                          <MarketProductVisual product={item.product} />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="text-sm font-bold text-[#084F5A] dark:text-white leading-snug line-clamp-2">
                            {item.product.titleAr}
                          </div>
                          {item.useCohortRate && (
                            <div className="text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                              مفعّل بسعر باقة الدفعة / المجموعة
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="inline-flex items-center gap-1 border border-[#CFE4E6] dark:border-[#244954] rounded-lg px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateQty(
                                    item.productId,
                                    item.useCohortRate,
                                    -1
                                  )
                                }
                                aria-label="إنقاص الكمية"
                                className="p-1 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2 text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateQty(
                                    item.productId,
                                    item.useCohortRate,
                                    1
                                  )
                                }
                                aria-label="زيادة الكمية"
                                className="p-1 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-[#084F5A] dark:text-white tabular-nums">
                                {formatMarketPrice(item.lineTotalEgp, currency)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveItem(
                                    item.productId,
                                    item.useCohortRate
                                  )
                                }
                                aria-label="حذف المنتج"
                                className="text-[#991B1B] dark:text-[#FCA5A5] p-1 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Order Summary + COD Verification Form */}
                  <form
                    onSubmit={handleSubmitOrder}
                    className="p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-3"
                  >
                    <h3 className="text-sm font-extrabold text-[#084F5A] dark:text-white">
                      بيانات الطلب والتوصيل
                    </h3>
                    <p className="text-xs leading-6 text-[#8A5A12] bg-[#FFF8E8] border border-[#F3D99B] rounded-lg px-3 py-2">هذه نسخة تجهيز الطلبات: عند التأكيد سيظهر ملخص محلي للتجربة فقط، ولن يُرسل الطلب إلى بائع أو يُحصّل أي مبلغ في هذه المرحلة.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="الاسم بالكامل"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-sm"
                      />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="رقم الهاتف / واتساب"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        placeholder="الدولة والمدينة (مصر / السعودية / الإمارات)"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="العنوان أو اسم الكلية"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {(
                        [
                          ['cod', 'الدفع عند الاستلام (COD)'],
                          ['cohort', 'فاتورة مجموعة كلية'],
                        ] as const
                      ).map(([pmKey, pmLabel]) => (
                        <button
                          key={pmKey}
                          type="button"
                          onClick={() => setPaymentMethod(pmKey)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            paymentMethod === pmKey
                              ? 'bg-[#0B6E7A] text-white border-[#0B6E7A]'
                              : 'bg-[#FAF7F0] dark:bg-[#081418] border-[#CFE4E6] dark:border-[#244954]'
                          }`}
                        >
                          {pmLabel}
                        </button>
                      ))}
                    </div>

                    {checkoutError && (
                      <p className="text-xs font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                        {checkoutError}
                      </p>
                    )}

                    <div className="pt-3 border-t border-[#E6F1F1] dark:border-[#1B3A44] space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span>المجموع الفرعي</span>
                        <span className="font-bold tabular-nums">
                          {formatMarketPrice(subtotalEgp, currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>الشحن والتوصيل</span>
                        <span className="font-bold tabular-nums">
                          {shippingEgp === 0
                            ? 'مجاني'
                            : formatMarketPrice(shippingEgp, currency)}
                        </span>
                      </div>
                      <div className="flex justify-between text-base font-extrabold text-[#084F5A] dark:text-white pt-1">
                        <span>الإجمالي المستحق</span>
                        <span className="tabular-nums">
                          {formatMarketPrice(grandTotalEgp, currency)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white text-sm font-extrabold hover:from-[#085964] hover:to-[#178791] cursor-pointer"
                    >
                      تجهيز ملخص الطلب
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
