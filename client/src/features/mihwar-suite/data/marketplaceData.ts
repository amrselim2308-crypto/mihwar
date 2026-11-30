import heroAgritechImg from '../assets/images/market_hero_agritech_1795996063371.jpg';
import hydroponicTowerImg from '../assets/images/market_hydroponic_tower_1795996064898.jpg';
import aquaponicsHomeImg from '../assets/images/market_aquaponics_home_1795996065051.jpg';
import waterMetersImg from '../assets/images/market_meters_sensors_1795996065586.jpg';
import rareSeedsImg from '../assets/images/market_rare_seeds_1795996065389.jpg';
import medWaxCaseImg from '../assets/images/market_student_med_eng_1795996066255.jpg';

import soilNpkProbeImg from '../assets/images/prod_soil_npk_probe_1795996805710.jpg';
import rooftopDripBedsImg from '../assets/images/prod_rooftop_drip_beds_1795996806516.jpg';
import hydroNutrientsKitImg from '../assets/images/prod_hydro_nutrients_kit_1795996806882.jpg';
import schoolCalcBundleImg from '../assets/images/prod_school_calc_bundle_1795996806603.jpg';
import engLaserScaleImg from '../assets/images/prod_eng_laser_scale_1795996807707.jpg';
import medSutureKitImg from '../assets/images/prod_med_suture_kit_1795996808004.jpg';
import book7AgriCoverImg from '../assets/images/book7_cover_greenhouse_1795991394048.jpg';

export type MarketDivision = 'all' | 'agritech' | 'students' | 'bundles';
export type MarketSubcategory =
  | 'all'
  | 'hydroponics_home'
  | 'aquaculture_home'
  | 'meters_sensors'
  | 'seeds_inputs'
  | 'school_prep'
  | 'engineering_tools'
  | 'medical_wax'
  | 'college_bundles'
  | 'subscriptions';

export type CurrencyCode = 'EGP' | 'SAR' | 'AED';

export interface MarketProduct {
  id: string;
  sku: string;
  division: Exclude<MarketDivision, 'all'>;
  subcategory: Exclude<MarketSubcategory, 'all'>;
  categoryLabelAr: string;
  titleAr: string;
  subtitleAr: string;
  descriptionAr: string;
  specs: string[];
  /** Base price in EGP (converted cleanly to SAR / AED) */
  priceEgp: number;
  originalPriceEgp?: number;
  discountPercent?: number;
  marketBenchmarkNote?: string;
  cohortPriceEgp?: number;
  cohortLabel?: string;
  unitLabel: string;
  rating: number;
  reviewCount: number;
  stockStatus:
    | 'متوفر للشحن الفوري'
    | 'متوفر · كمية محدودة'
    | 'اشتراك رقمي فوري + شحن';
  image?: string;
  imageAlt: string;
  bundleGalleryImages?: { src: string; alt: string }[];
  linkedPlatformBenefit?: string;
}

export const MARKET_HERO_IMAGE = heroAgritechImg;

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; labelAr: string; rateFromEgp: number; freeShippingMin: number }
> = {
  EGP: {
    symbol: 'ج.م',
    labelAr: 'مصر (ج.م)',
    rateFromEgp: 1,
    freeShippingMin: 2500,
  },
  SAR: {
    symbol: 'ر.س',
    labelAr: 'السعودية (ر.س)',
    rateFromEgp: 0.08,
    freeShippingMin: 220,
  },
  AED: {
    symbol: 'د.إ',
    labelAr: 'الإمارات (د.إ)',
    rateFromEgp: 0.078,
    freeShippingMin: 215,
  },
};

export function formatMarketPrice(amountEgp: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted =
    currency === 'EGP'
      ? Math.round(amountEgp)
      : Math.round(amountEgp * cfg.rateFromEgp);
  return `${converted.toLocaleString('en-US')} ${cfg.symbol}`;
}

export const MARKET_SUBCATEGORIES: {
  id: MarketSubcategory;
  division: MarketDivision;
  labelAr: string;
}[] = [
  { id: 'all', division: 'all', labelAr: 'كل الأقسام' },
  { id: 'hydroponics_home', division: 'agritech', labelAr: 'الزراعة المائية والأسطح' },
  { id: 'aquaculture_home', division: 'agritech', labelAr: 'الاستزراع السمكي المنزلي' },
  { id: 'meters_sensors', division: 'agritech', labelAr: 'أجهزة قياس المياه والتربة' },
  { id: 'seeds_inputs', division: 'agritech', labelAr: 'البذور النادرة والمواد الحديثة' },
  { id: 'school_prep', division: 'students', labelAr: 'عروض الإعدادية والثانوية' },
  { id: 'engineering_tools', division: 'students', labelAr: 'عدد طلاب الهندسة' },
  { id: 'medical_wax', division: 'students', labelAr: 'أدوات الطب والنحت الشمعي' },
  { id: 'college_bundles', division: 'bundles', labelAr: 'باقات الكلية الواحدة والمجموعات' },
  { id: 'subscriptions', division: 'bundles', labelAr: 'عروض الاشتراكات المدمجة' },
];

export interface MarketExternalDealBenchmark {
  id: string;
  sourceLabel: string;
  categoryAr: string;
  titleAr: string;
  externalMarketRangeAr: string;
  mihwarOfferEgp: number;
  savingLabelAr: string;
  targetProductId: string;
}

/** Real-world deal benchmarks compared against Amazon.eg, Noon, and Jumia */
export const MARKET_EXTERNAL_DEAL_BENCHMARKS: MarketExternalDealBenchmark[] = [
  {
    id: 'deal-school-calc',
    sourceLabel: 'مقارنة عروض نون وجوميا وأمازون (العودة للمدارس)',
    categoryAr: 'طلاب الإعدادية والثانوية',
    titleAr: 'حقيبة Casio FX-991EX/ARX + طقم هندسة معدني + كراسة + أقلام تحديد',
    externalMarketRangeAr: '1,350 – 1,550 ج.م على المتاجر الكبرى',
    mihwarOfferEgp: 980,
    savingLabelAr: 'وفّر 32%',
    targetProductId: 'stu-school-prep',
  },
  {
    id: 'deal-eng-laser',
    sourceLabel: 'مقارنة عروض أمازون ونون (عدد المكتب الفني والهندسة)',
    categoryAr: 'طلاب الهندسة والموقع',
    titleAr: 'متر ليزر SNDWAY 50م + كاليبر رقمي 150مم + مسطرة سكيل ألمنيوم',
    externalMarketRangeAr: '2,450 – 2,850 ج.م عند شراء كل أداة منفردة',
    mihwarOfferEgp: 1890,
    savingLabelAr: 'وفّر 29%',
    targetProductId: 'stu-eng-toolkit',
  },
  {
    id: 'deal-soil-npk',
    sourceLabel: 'مقارنة عروض نون وأمازون (أجهزة فحص التربة الذكية)',
    categoryAr: 'الأجريتك وفحص التربة',
    titleAr: 'جهاز فحص التربة الرقمي 7 في 1 (NPK + الرطوبة + pH + EC + الحرارة)',
    externalMarketRangeAr: '2,250 – 2,600 ج.م في العروض الموسمية',
    mihwarOfferEgp: 1790,
    savingLabelAr: 'وفّر 25%',
    targetProductId: 'agri-soil-npk-meter',
  },
  {
    id: 'deal-water-ph-ec',
    sourceLabel: 'مقارنة عروض أمازون مصر ونون (أجهزة قياس جودة المياه)',
    categoryAr: 'الزراعة المائية والأسماك',
    titleAr: 'جهاز قياس المياه 4 في 1 (pH + EC + الملوحة TDS + الحرارة) + 3 معايرة',
    externalMarketRangeAr: '1,450 – 1,800 ج.م للمجموعات المماثلة',
    mihwarOfferEgp: 1150,
    savingLabelAr: 'وفّر 28%',
    targetProductId: 'agri-water-meter',
  },
];

export const MARKET_PRODUCTS: MarketProduct[] = [
  // =========================================================
  // 1. AGRITECH & HOME FARMING STORE (Every item has a UNIQUE photo)
  // =========================================================
  {
    id: 'agri-hydro-tower',
    sku: 'MH-AG-101',
    division: 'agritech',
    subcategory: 'hydroponics_home',
    categoryLabelAr: 'زراعة مائية حديثة',
    titleAr: 'برج الزراعة المائية المنزلي الذكي (28 فتحة + إضاءة نمو LED)',
    subtitleAr: 'نظام زراعة رأسية بدون تربة للشرفات والمطابخ والأسطح — توفير 90% من المياه',
    descriptionAr:
      'منظومة زراعة مائية رأسية متكاملة للخضروات الورقية والنعناع والفراولة داخل المنزل أو على السطح. مزودة بمضخة غاطسة هادئة ومؤقت ري آلي وسلة شتلات وأقراص إنبات.',
    specs: [
      '28 جيب زراعة غذائي آمن خالٍ من BPA',
      'خزان مدمج سعة 22 لتر بمؤشر مستوى المياه',
      'طيف إضاءة نمو LED للنباتات الداخلية',
      'يشمل عبوة مغذيات A+B مجانًا لأول موسم',
    ],
    priceEgp: 3950,
    originalPriceEgp: 4950,
    discountPercent: 20,
    marketBenchmarkNote: 'عرض مواسم الأجريتك · مقارنة بمتوسط 4,800+ ج.م في المتاجر',
    unitLabel: 'طقم كامل جاهز للتشغيل',
    rating: 4.9,
    reviewCount: 148,
    stockStatus: 'متوفر للشحن الفوري',
    image: hydroponicTowerImg,
    imageAlt: 'برج الزراعة المائية المنزلي بالنباتات الورقية',
    linkedPlatformBenefit: 'يشمل كتيب تشغيل مجاني متوافق مع كتاب الزراعة المحمية السابع',
  },
  {
    id: 'agri-aquaponics-home',
    sku: 'MH-AQ-102',
    division: 'agritech',
    subcategory: 'aquaculture_home',
    categoryLabelAr: 'استزراع سمكي منزلي',
    titleAr: 'وحدة الاستزراع السمكي المنزلي المصغرة (أكوابونيك 120 لتر)',
    subtitleAr: 'حوض تربية أسماك منزلي بسيط مرتبط بحوض زراعة أعشاب علوي بدون تغيير ماء يومي',
    descriptionAr:
      'نظام متكامل لتربية أسماك الزينة أو زريعة البلطي المنزلية في الشرفة أو الحديقة مع تدوير حيوي ذكي يحوّل مخلفات الأسماك إلى سماد طبيعي لنمو الريحان والنعناع والطماطم الشيري.',
    specs: [
      'حوض أكريليك معزز 120 لتر + حوض زراعة علوي بحصى الطين الممتد',
      'مضخة تدوير 12 واط موفرة للطاقة + حجر تهوية أكسجين',
      'سيفون تلقائي لتنقية المياه بيولوجيًا بدون روائح',
      'دليل عملي لتربية الأسماك المنزلية وضبط الأمونيا',
    ],
    priceEgp: 3490,
    originalPriceEgp: 4300,
    discountPercent: 19,
    marketBenchmarkNote: 'باقة منزلية كاملة شاملة الفلترة الحيوية والمضخة',
    unitLabel: 'منظومة منزلية كاملة',
    rating: 4.8,
    reviewCount: 94,
    stockStatus: 'متوفر للشحن الفوري',
    image: aquaponicsHomeImg,
    imageAlt: 'نظام استزراع سمكي منزلي صغير مع زراعة أعشاب علوية',
    linkedPlatformBenefit: 'متوافق مع مسار إدارة المياه والاستزراع الحديث',
  },
  {
    id: 'agri-rooftop-kit',
    sku: 'MH-RF-103',
    division: 'agritech',
    subcategory: 'hydroponics_home',
    categoryLabelAr: 'زراعة الأسطح والبيوت',
    titleAr: 'طقم زراعة الأسطح المعياري (أحواض مرتفعة + شبكة تنقيط أوتوماتيك)',
    subtitleAr: 'أحواض مرتفعة خفيفة الوزن لا تحمّل السطح، مع تصريف محكم وشبكة ري مبرمجة',
    descriptionAr:
      'مصمم خصيصًا لزراعة الأسطح والبلكونات في المدن العربية: أحواض مرتفعة معزولة الرطوبة، مع شبكة تنقيط أوتوماتيك بتايمر رقمي وخليط بيتموس وبيرلايت لزراعة الطماطم الشيري والريحان والخيار.',
    specs: [
      'أحواض معزولة 100×50 سم بتصريف سفلي آمن للسطح',
      'مؤقت ري إلكتروني + 20 نقطة تنقيط تعويض ضغط',
      'خليط زراعي خفيف الوزن جاهز للزراعة المنزلية',
      'إنتاج متجدد من خضروات العائلة اليومية طوال العام',
    ],
    priceEgp: 2750,
    originalPriceEgp: 3400,
    discountPercent: 19,
    marketBenchmarkNote: 'شامل شبكة التنقيط والتايمر وتربة البدء',
    unitLabel: 'مجموعة السطح كاملة',
    rating: 4.8,
    reviewCount: 112,
    stockStatus: 'متوفر للشحن الفوري',
    image: rooftopDripBedsImg,
    imageAlt: 'أحواض زراعة الأسطح المعيارية مع شبكة التنقيط والطماطم',
    linkedPlatformBenefit: 'يشمل جدول الري والتسميد الأسبوعي من مكتبة مِحور',
  },
  {
    id: 'agri-water-meter',
    sku: 'MH-MS-201',
    division: 'agritech',
    subcategory: 'meters_sensors',
    categoryLabelAr: 'أجهزة قياس المياه',
    titleAr: 'جهاز قياس حرارة المياه و pH و EC والملوحة 4 في 1 (مقاوم للماء IP67)',
    subtitleAr: 'قراءة فورية دقيقة لحموضة المحلول المغذي والتوصيل الكهربائي وملوحة مياه الري والأسماك',
    descriptionAr:
      'أداة أساسية لكل مزارع مائي أو مربي أسماك أو مهندس شبكة ري: يقيس درجة حرارة الماء (°C)، الرقم الهيدروجيني (pH)، التوصيل الكهربائي (EC)، والأملاح الذائبة (TDS/Salinity) بدقة معملية ومعايرة تلقائية.',
    specs: [
      'مدى pH من 0.00 إلى 14.00 بدقة ±0.01',
      'قياس EC (mS/cm) والملوحة حتى 9990 ppm + حرارة الماء',
      'تعويض حرارة تلقائي ATC وشاشة خلفية مضيئة',
      'يأتي مع 3 أكياس محاليل معايرة قياسية مجانًا',
    ],
    priceEgp: 1150,
    originalPriceEgp: 1600,
    discountPercent: 28,
    marketBenchmarkNote: 'مقارنة عروض أمازون ونون (متوسط السوق 1,450–1,800 ج.م)',
    cohortPriceEgp: 960,
    cohortLabel: 'عرض مجموعات الكلية (5+ أجهزة)',
    unitLabel: 'جهاز + محاليل معايرة',
    rating: 4.9,
    reviewCount: 230,
    stockStatus: 'متوفر للشحن الفوري',
    image: waterMetersImg,
    imageAlt: 'جهاز قياس حرارة المياه و pH و EC والملوحة الاحترافي',
  },
  {
    id: 'agri-soil-npk-meter',
    sku: 'MH-MS-202',
    division: 'agritech',
    subcategory: 'meters_sensors',
    categoryLabelAr: 'أجهزة قياس التربة',
    titleAr: 'جهاز فحص التربة الرقمي 7 في 1 (NPK + الرطوبة + pH + EC + الحرارة)',
    subtitleAr: 'مسبار ستانلس مزدوج لقياس النيتروجين والفوسفور والبوتاسيوم ونسبة الرطوبة فورًا في الحقل',
    descriptionAr:
      'ودّع التسميد العشوائي: مسبار رقمي مزدوج المجسات يقيس تراكيز العناصر الكبرى NPK في التربة (mg/kg) مع قياس مباشر لرطوبة منطقة الجذور وحرارة التربة وملوحة التربة EC ودرجة pH خلال ثوانٍ.',
    specs: [
      'قياس عناصر التربة: النيتروجين N والفوسفور P والبوتاسيوم K',
      'قياس رطوبة التربة 0–99% + ملوحة التربة EC + الحرارة + pH',
      'مجس فولاذ مزدوج مقاوم للصدأ والتآكل',
      'مثالي للمزارع، البيوت المحمية، وزراعات الحدائق والأسطح',
    ],
    priceEgp: 1790,
    originalPriceEgp: 2400,
    discountPercent: 25,
    marketBenchmarkNote: 'مقارنة عروض نون وأمازون (متوسط 2,250–2,600 ج.م)',
    cohortPriceEgp: 1490,
    cohortLabel: 'عرض طلاب كلية الزراعة (5+)',
    unitLabel: 'جهاز قياس تربة 7 في 1',
    rating: 4.9,
    reviewCount: 164,
    stockStatus: 'متوفر للشحن الفوري',
    image: soilNpkProbeImg,
    imageAlt: 'جهاز قياس عناصر التربة NPK ورطوبة التربة الرقمي 7 في 1',
  },
  {
    id: 'agri-rare-seeds',
    sku: 'MH-SD-301',
    division: 'agritech',
    subcategory: 'seeds_inputs',
    categoryLabelAr: 'بذور نادرة وزراعات بديلة',
    titleAr: 'مجموعة البذور النادرة والزراعات البديلة عالية العائد (8 أصناف + أقراص إنبات)',
    subtitleAr: 'بذور زعفران، ستيفيا بديل السكر، طماطم سوداء، جزر بنفسجي، وكينوا — مختبرة الإنبات',
    descriptionAr:
      'تشكيلة مختارة للزراعات البديلة عالية القيمة التسويقية والهواة الباحثين عن التميز: بذور نقية معبأة في أنابيب زجاجية محكمة مع أقراص بيتموس كوكوبيت مضغوطة وجدول زراعة لكل صنف.',
    specs: [
      '8 أصناف نادرة: زعفران، ستيفيا، طماطم Black Krim، جزر بنفسجي، كينوا',
      'نسبة إنبات مختبرة تتجاوز 88% مع تاريخ تعبئة حديث',
      'تتضمن 16 قرص إنبات جوز الهند العضوي Coco-Peat',
      'دليل درجات الحرارة والملوحة المناسبة لكل بذرة',
    ],
    priceEgp: 680,
    originalPriceEgp: 890,
    discountPercent: 24,
    marketBenchmarkNote: 'بذور نقية معبأة في أنابيب حفظ محكمة',
    unitLabel: 'صندوق الـ 8 أصناف',
    rating: 4.9,
    reviewCount: 185,
    stockStatus: 'متوفر · كمية محدودة',
    image: rareSeedsImg,
    imageAlt: 'أنابيب بذور نادرة وأقراص إنبات زراعية حديثة',
  },
  {
    id: 'agri-modern-inputs',
    sku: 'MH-IN-302',
    division: 'agritech',
    subcategory: 'seeds_inputs',
    categoryLabelAr: 'مواد زراعية حديثة',
    titleAr: 'باقة المغذيات المائية A+B + محفز جذور الطحالب KELP + قوالب كوكوبيت عضوي',
    subtitleAr: 'تركيبات متوازنة خالية من الترسيب للأنظمة المائية والزراعة العضوية بالمنزل',
    descriptionAr:
      'حزمة مواد زراعية حديثة عالية النقاء جاهزة للاستخدام المباشر في الأبراج المائية وأحواض الأسطح بدون انسداد لنقاطات الري، مع محفز حيوي طبيعي (مستخلص طحالب بحرية KELP) وقالبين كوكوبيت مضغوط.',
    specs: [
      'عبوة Hydro-Grow A (1 لتر) + Hydro-Bloom B (1 لتر)',
      'عبوة KELP محفز تجذير ومناعة نباتية طبيعي 500 مل',
      'قالبان كوكوبيت عضوي مضغوط قليل الملوحة OMRI',
      'تكفي لتحضير حتى 1000 لتر محلول تغذية متكامل',
    ],
    priceEgp: 540,
    originalPriceEgp: 720,
    discountPercent: 25,
    marketBenchmarkNote: 'أوفر 25% من شراء العبوات بشكل منفصل',
    unitLabel: 'طقم تغذية موسم كامل',
    rating: 4.8,
    reviewCount: 121,
    stockStatus: 'متوفر للشحن الفوري',
    image: hydroNutrientsKitImg,
    imageAlt: 'عبوات المغذيات المائية A و B ومحفز الجذور وقوالب الكوكوبيت',
  },

  // =========================================================
  // 2. STUDENTS & SPECIALIST SUPPLIES STORE (UNIQUE photos + real deal benchmarks)
  // =========================================================
  {
    id: 'stu-school-prep',
    sku: 'MH-ST-401',
    division: 'students',
    subcategory: 'school_prep',
    categoryLabelAr: 'عروض الإعدادية والثانوية',
    titleAr: 'حقيبة التفوق للمدرسة والثانوية (Casio 991 علمية + هندسة معدنية + كراسة + تحديد)',
    subtitleAr: 'آلة حاسبة علمية مسموحة بالامتحانات + طقم هندسة فولاذي + دفتر قوانين وأقلام تحديد',
    descriptionAr:
      'مستوحاة من أقوى عروض العودة للمدارس على أمازون ونون وجوميا بخصم مجمع 32%: آلة حاسبة علمية أصلية (Casio FX-991EX/ARX فئة 552 وظيفة)، طقم هندسة معدني كامل، دفتر مراجعة منظم، و5 أقلام تحديد باستيل.',
    specs: [
      'آلة حاسبة علمية متقدمة معتمدة لامتحانات مصر والسعودية والإمارات',
      'علبة هندسة معدنية كاملة (برجل، منقلة، مسطرة معدنية، مثلثات)',
      'دفتر مراجعة مجلد + 5 أقلام تظليل للقوانين والمسائل',
      'مربوطة مجانًا بقسم ملخصات الثانوية العامة في منصة مِحور',
    ],
    priceEgp: 980,
    originalPriceEgp: 1450,
    discountPercent: 32,
    marketBenchmarkNote: 'عرض موازي لعروض نون وجوميا وأمازون للطلاب (توفير 470 ج.م)',
    cohortPriceEgp: 790,
    cohortLabel: 'عرض الفصل / المدرسة (10+ حقائب)',
    unitLabel: 'حقيبة الطالب المتكاملة',
    rating: 4.9,
    reviewCount: 312,
    stockStatus: 'متوفر للشحن الفوري',
    image: schoolCalcBundleImg,
    imageAlt: 'آلة حاسبة علمية وطقم هندسة معدني ودفتر وأقلام تحديد لطلاب المدارس',
    linkedPlatformBenefit: 'تفعيل مجاني لأدوات مراجعة الثانوية العامة التفاعلية',
  },
  {
    id: 'stu-eng-toolkit',
    sku: 'MH-EN-402',
    division: 'students',
    subcategory: 'engineering_tools',
    categoryLabelAr: 'أدوات طلاب الهندسة',
    titleAr: 'عدّة المهندس والموقع (متر ليزر 50م + كاليبر رقمي ستانلس + مسطرة سكيل ألمنيوم)',
    subtitleAr: 'نفس التشكيلة الأعلى تقييمًا على نون وأمازون في طقم موحد للمعماري والمدني والري',
    descriptionAr:
      'مجموعة أدوات هندسية احترافية تجمع بين مقياس المسافة الليزري 50 مترًا (بدقة ±2مم)، والكاليبر الرقمي الفولاذي 150مم، ومسطرة السكيل المثلثية المؤكسدة مع أقلام الرسم الميكانيكية.',
    specs: [
      'جهاز قياس مسافة بالليزر 50 مترًا (حساب المساحة والحجم وفيثاغورس)',
      'كاليبر رقمي فولاذي (Vernier Caliper) دقة 0.01 مم',
      'مسطرة سكيل ألمنيوم أزرق محفورة بالليزر + قلم رسم فني',
      'توفر 29% مقارنة بشراء الأدوات منفردة من المتاجر الكبرى',
    ],
    priceEgp: 1890,
    originalPriceEgp: 2650,
    discountPercent: 29,
    marketBenchmarkNote: 'مقارنة بسعر المتر الليزري والكاليبر منفردين على نون وأمازون',
    cohortPriceEgp: 1490,
    cohortLabel: 'عرض طلاب كلية واحدة (5+ أطقم)',
    unitLabel: 'طقم مهندس متكامل',
    rating: 4.9,
    reviewCount: 176,
    stockStatus: 'متوفر للشحن الفوري',
    image: engLaserScaleImg,
    imageAlt: 'جهاز قياس ليزر 50م وكاليبر رقمي ومسطرة سكيل هندسية',
    linkedPlatformBenefit: 'مربوط بالمكتبة الهندسية الـ 10 وقوالب Excel المجانية',
  },
  {
    id: 'stu-med-wax',
    sku: 'MH-MD-501',
    division: 'students',
    subcategory: 'medical_wax',
    categoryLabelAr: 'طب الأسنان والأدوات الشمعية',
    titleAr: 'طقم الأدوات الشمعية والنحت التشريحي لطلاب الطب وطب الأسنان (ستانلس + حافظة)',
    subtitleAr: 'مجموعة نحت شمع طبية كاملة 12 أداة مزدوجة من الفولاذ الطبي + حقيبة ترتيب للمعمل',
    descriptionAr:
      'صُمم لطلبة كليات طب الأسنان والطب البشري في معامل النحت التشريحي: أدوات نحت شمعية (Le Cron, Hollenback, PK Thomas) من الفولاذ الطبي غير القابل للصدأ مع حافظة مبطنة وسحّاب عملي.',
    specs: [
      'أدوات نحت شمع مزدوجة الأطراف ومقص ومشرط وملقط طبي',
      'مقاومة للتعقيم المتكرر بالبخار والأوتوكلاف بدون صدأ',
      'حافظة قماشية بسحّاب مخصصة لترتيب كل أداة في المعمل',
      'تناسب معامل التمريض وطب الأسنان والتشريح من الفرقة الأولى',
    ],
    priceEgp: 1090,
    originalPriceEgp: 1450,
    discountPercent: 25,
    marketBenchmarkNote: 'جودة معملية معتمدة لطلبة كليات طب الأسنان',
    cohortPriceEgp: 850,
    cohortLabel: 'عرض الدفعة / السكشن (10+ أطقم)',
    unitLabel: 'شنطة أدوات شمعية كاملة',
    rating: 4.9,
    reviewCount: 204,
    stockStatus: 'متوفر للشحن الفوري',
    image: medWaxCaseImg,
    imageAlt: 'حقيبة أدوات النحت الشمعي والتشريح الطبي من الفولاذ المقاوم للصدأ',
  },
  {
    id: 'stu-med-suture',
    sku: 'MH-MD-502',
    division: 'students',
    subcategory: 'medical_wax',
    categoryLabelAr: 'أدوات طلاب الطب البشري',
    titleAr: 'طقم التدريب الجراحي والغرز للطلاب (لوح سيليكون 3 طبقات + أدوات ستانلس + خيوط)',
    subtitleAr: 'أدوات تشريح وجراحة معملية، خيوط نايلون معقمة، ولوح سيليكون يحاكي الجلد والعضلات',
    descriptionAr:
      'أداة تدريب عملي متكاملة لطلاب الطب البشري والبيطري والتمريض لإتقان مهارات التشريح والغرز الجراحية قبل التدريب الإكلينيكي والمستشفى.',
    specs: [
      'لوح تدريب سيليكون 3 طبقات مقاوم للتمزق بـ 14 جرحًا تدريبيًا',
      'ماسك إبر، مقص جراحي، ملقط تشريح مسنن من الستانلس ستيل',
      'عبوات خيوط جراحية نايلون 3-0 معقمة بإبر منحنية للتدريب',
      'حقيبة منظمة مبطنة مناسبة للمعمل والامتحان العملي',
    ],
    priceEgp: 890,
    originalPriceEgp: 1220,
    discountPercent: 27,
    marketBenchmarkNote: 'مقارنة بأسعار مستوردين على أمازون مصر (وفر 27%)',
    cohortPriceEgp: 690,
    cohortLabel: 'خصم المجموعات الطبية (5+)',
    unitLabel: 'حقيبة تدريب جراحية',
    rating: 4.9,
    reviewCount: 158,
    stockStatus: 'متوفر للشحن الفوري',
    image: medSutureKitImg,
    imageAlt: 'لوح تدريب الغرز الجراحية ثلاثي الطبقات مع أدوات التشريح والخيوط',
  },

  // =========================================================
  // 3. SINGLE-COLLEGE BUNDLES & SUBSCRIPTION OFFERS (Multi-photo Bundle Gallery!)
  // =========================================================
  {
    id: 'bun-college-agri-eng',
    sku: 'MH-BN-601',
    division: 'bundles',
    subcategory: 'college_bundles',
    categoryLabelAr: 'باقة كلية واحدة (خصم جماعي)',
    titleAr: 'باقة «كلية واحدة» للزراعة والهندسة — جهاز pH/EC + جهاز NPK + متر ليزر + الكتاب',
    subtitleAr: 'تجهيز كامل لمشاريع التخرج والقياس الميداني مع نسخة الكتاب المطبوع واشتراك الكورسات',
    descriptionAr:
      'باقة اقتصادية صُممت لطلاب الكلية الواحدة ومشاريع التخرج: اجمع جهاز فحص المياه 4 في 1 وجهاز التربة 7 في 1 مع عدّة الهندسة والمرجع الورقي واشتراك المنصة بخصم يصل إلى 30% للدفعات.',
    specs: [
      'جهاز قياس المياه 4×1 + جهاز قياس عناصر التربة NPK 7×1',
      'مسطرة سكيل ومتر ليزر 50م + نسخة كتاب الزراعة المحمية المجلدة',
      'دخول كامل لـ 10 كورسات تخصصية في المنظومة التدريبية',
      'خصم إضافي تلقائي عند طلب مجموعة طلاب (5 باقات فأكثر)',
    ],
    priceEgp: 3850,
    originalPriceEgp: 5400,
    discountPercent: 29,
    marketBenchmarkNote: 'توفير 1,550 ج.م مقارنة بشراء كل جهاز وكتاب منفردًا',
    cohortPriceEgp: 3150,
    cohortLabel: 'سعر الدفعة للكلية الواحدة (5+ طلاب)',
    unitLabel: 'باقة الكلية المتكاملة',
    rating: 4.9,
    reviewCount: 89,
    stockStatus: 'متوفر للشحن الفوري',
    imageAlt: 'باقة كلية واحدة للزراعة والهندسة والقياس',
    bundleGalleryImages: [
      { src: waterMetersImg, alt: 'جهاز قياس المياه pH/EC' },
      { src: soilNpkProbeImg, alt: 'جهاز فحص التربة NPK' },
      { src: engLaserScaleImg, alt: 'عدّة المهندس ومتر الليزر' },
      { src: book7AgriCoverImg, alt: 'كتاب الزراعة المحمية السابع' },
    ],
    linkedPlatformBenefit: 'تشمل شهادة إتمام مسار تطبيقي عبر منصة مِحور',
  },
  {
    id: 'bun-college-med',
    sku: 'MH-BN-602',
    division: 'bundles',
    subcategory: 'college_bundles',
    categoryLabelAr: 'باقة كلية الطب والأسنان',
    titleAr: 'باقة «كلية الطب الموحدة» — طقم الأدوات الشمعية + طقم الغرز الجراحية والسيليكون',
    subtitleAr: 'التجهيز الكامل لطلبة السنوات الأولى والإكلينيكية بسعر مخفض للمجموعات والدفعات',
    descriptionAr:
      'اجمع طقم النحت الشمعي الطبي مع حقيبة التدريب الجراحي والغرز ثلاثية الطبقات، واحصل على كود خصم جماعي لزملاء السكشن أو الكلية مع توصيل مجاني لنقطة الجامعة.',
    specs: [
      'طقم الأدوات الشمعية والنحت التشريحي (حافظة ستانلس كاملة)',
      'لوح التدريب الجراحي السيليكون 3 طبقات + مقص وماسك إبر وخيوط',
      'خصم إضافي 22% لطلبات الدفعة أو السكشن (من 5 طلاب فأكثر)',
      'شحن مجاني مباشر لنقطة الكلية أو السكن الجامعي',
    ],
    priceEgp: 1690,
    originalPriceEgp: 2670,
    discountPercent: 37,
    marketBenchmarkNote: 'عرض الدفعات لطلبة الطب وطب الأسنان · وفّر 980 ج.م',
    cohortPriceEgp: 1350,
    cohortLabel: 'سعر الدفعة / السكشن (5+ طلاب)',
    unitLabel: 'الباقة الطبية الشاملة',
    rating: 4.9,
    reviewCount: 134,
    stockStatus: 'متوفر للشحن الفوري',
    imageAlt: 'باقة كلية الطب والأسنان الشاملة',
    bundleGalleryImages: [
      { src: medWaxCaseImg, alt: 'طقم النحت الشمعي والتشريح' },
      { src: medSutureKitImg, alt: 'طقم الغرز الجراحية والسيليكون' },
    ],
  },
  {
    id: 'bun-sub-combo',
    sku: 'MH-SB-701',
    division: 'bundles',
    subcategory: 'subscriptions',
    categoryLabelAr: 'عرض خاص على الاشتراكات',
    titleAr: 'اشتراك «مِحور بلس السنوي + باقة المزارع والطالب» (60 كورس + خصم 20% بالمتجر)',
    subtitleAr: 'افتح جميع الكورسات الاحترافية لمدة سنة واحصل على خصم ثابت 20% على كل أجهزة السوق',
    descriptionAr:
      'أقوى عرض اشتراك في منصة مِحور: وصول سنوي غير محدود لكل مسارات الأكاديمية (الـ 60 كورسًا والشهادات المهنية) مع خصم ثابت 20% على أنظمة الزراعة المائية والأسماك وأجهزة القياس وأدوات الطلاب وشحن مجاني دائم.',
    specs: [
      'اشتراك سنوي شامل الـ 60 كورسًا الهندسي والزراعي والإداري',
      'بطاقة خصم 20% فورية طوال العام على كل منتجات المتجر',
      'استشارات شهرية لتأسيس مشاريع الزراعة المائية والأسماك بالمنزل',
      'إمكانية تفعيل باقة مجموعات الأصدقاء أو فرق الشركات (5 حسابات)',
    ],
    priceEgp: 2200,
    originalPriceEgp: 3600,
    discountPercent: 39,
    marketBenchmarkNote: 'أقوى عرض سنوي يجمع التدريب + خصومات الأجهزة',
    cohortPriceEgp: 1690,
    cohortLabel: 'اشتراك مجموعة / 5 حسابات بسعر مخفض',
    unitLabel: 'اشتراك سنوي + مزايا المتجر',
    rating: 5.0,
    reviewCount: 192,
    stockStatus: 'اشتراك رقمي فوري + شحن',
    imageAlt: 'اشتراك منصة مِحور السنوي المدمج مع المتجر',
    bundleGalleryImages: [
      { src: hydroponicTowerImg, alt: 'برج الزراعة المائية' },
      { src: aquaponicsHomeImg, alt: 'وحدة الاستزراع السمكي' },
      { src: rooftopDripBedsImg, alt: 'زراعة الأسطح المنزلية' },
      { src: hydroNutrientsKitImg, alt: 'المغذيات والمدخلات الحديثة' },
    ],
    linkedPlatformBenefit: 'تفعيل فوري لكل الكورسات + شحن مجاني طوال السنة',
  },
];
