import React, { useEffect, useState } from 'react'
import {
  ArrowLeft, ArrowRight, CalendarCheck, CheckCircle, Clock,
  Heart, Sparkle, Star, UsersThree,
  MapPin, Phone,
  PaperPlaneTilt, Info,
} from '@phosphor-icons/react'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../../lib/api'
import { useAsync } from '../../lib/useAsync'
import { cafeApplicationsApi, packagesApi, subscriptionsApi } from '../../lib/endpoints'
import type { Package } from '../../lib/types'
import DatePicker from '../../components/ui/DatePicker'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import './Subscriptions.css'

/** يصعد الصفحة لأعلى عند تغيير الـ dep */
function useScrollTop(dep: unknown) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [dep])
}


interface StaticGame {
  id: number
  name: string
  category: string
  description: string
  purchase_price: string
  rental_price_per_day: string
  min_players: number
  max_players: number
  play_duration_minutes: number
  tier: 'A' | 'B' | 'C'
  rating: number
}

const STATIC_GAMES: StaticGame[] = [
  // Tier A
  { id: 1,  name: 'مونوبولي',          category: 'استراتيجية',        description: 'لعبة اقتصادية تعتمد على شراء العقارات وتطويرها وإدارة الأموال بهدف إفلاس المنافسين.',     purchase_price: '35.00', rental_price_per_day: '4.50', min_players: 2, max_players: 6,  play_duration_minutes: 120, tier: 'A', rating: 4.8 },
  { id: 2,  name: 'أونو',              category: 'حفلات ولمات',       description: 'لعبة بطاقات سريعة وممتعة تطابق الألوان والأرقام مع حركات أكشن تقلب النص.',              purchase_price: '8.50',  rental_price_per_day: '1.50', min_players: 2, max_players: 10, play_duration_minutes: 30,  tier: 'A', rating: 4.9 },
  { id: 3,  name: 'القطط المتفجرة',   category: 'حفلات ولمات',       description: 'لعبة بطاقات مضحكة تعتمد على تجنب بطاقة القط المنفجر واستخدام بطاقات الحماية.',           purchase_price: '15.00', rental_price_per_day: '2.00', min_players: 2, max_players: 5,  play_duration_minutes: 20,  tier: 'A', rating: 4.7 },
  { id: 4,  name: 'جنغا',             category: 'حفلات ولمات',       description: 'لعبة توازن تتطلب إزالة القطع الخشبية من البرج وإعادة وضعها دون إسقاطه.',               purchase_price: '12.00', rental_price_per_day: '2.00', min_players: 2, max_players: 8,  play_duration_minutes: 25,  tier: 'A', rating: 4.6 },
  { id: 5,  name: 'مكعب روبيك',       category: 'ألغاز',             description: 'مكعب ألغاز ثلاثي الأبعاد يتطلب ترتيب الألوان على جميع الأوجه.',                        purchase_price: '7.00',  rental_price_per_day: '1.00', min_players: 1, max_players: 1,  play_duration_minutes: 20,  tier: 'A', rating: 4.5 },
  { id: 6,  name: 'خمّن من؟',         category: 'أطفال',             description: 'لعبة تخمين الشخصيات باستخدام الأسئلة التي تكون إجابتها نعم أو لا.',                   purchase_price: '20.00', rental_price_per_day: '2.50', min_players: 2, max_players: 2,  play_duration_minutes: 20,  tier: 'A', rating: 4.6 },
  { id: 7,  name: 'أربعة في صف',      category: 'أطفال',             description: 'لعبة تنافسية تعتمد على وضع الأقراص ومحاولة تكوين أربعة أقراص متصلة.',                 purchase_price: '13.00', rental_price_per_day: '1.75', min_players: 2, max_players: 2,  play_duration_minutes: 15,  tier: 'A', rating: 4.7 },
  { id: 8,  name: 'دومينو',           category: 'كلاسيكيات',         description: 'لعبة قطع الدومينو التي تعتمد على مطابقة الأرقام وبناء سلسلة من القطع.',                 purchase_price: '9.50',  rental_price_per_day: '1.50', min_players: 2, max_players: 4,  play_duration_minutes: 30,  tier: 'A', rating: 4.5 },
  { id: 9,  name: 'ورق الشدة',        category: 'كلاسيكيات',         description: 'مجموعة أوراق لعب كلاسيكية مناسبة للعديد من ألعاب الورق المعروفة.',                     purchase_price: '5.00',  rental_price_per_day: '0.75', min_players: 2, max_players: 6,  play_duration_minutes: 45,  tier: 'A', rating: 4.4 },
  // Tier B
  { id: 10, name: 'كاتان',            category: 'استراتيجية',        description: 'لعبة استراتيجية لبناء المستوطنات وجمع الموارد والتبادل التجاري مع اللاعبين.',            purchase_price: '42.00', rental_price_per_day: '5.00', min_players: 3, max_players: 4,  play_duration_minutes: 90,  tier: 'B', rating: 4.9 },
  { id: 11, name: 'تذكرة القطار',     category: 'استراتيجية',        description: 'لعبة تخطيط تعتمد على بناء خطوط السكك الحديدية وربط المدن وتحقيق الأهداف.',             purchase_price: '40.00', rental_price_per_day: '4.75', min_players: 2, max_players: 5,  play_duration_minutes: 60,  tier: 'B', rating: 4.8 },
  { id: 12, name: 'تويستر',           category: 'حفلات ولمات',       description: 'لعبة حركة وتوازن يضع فيها اللاعبون أيديهم وأقدامهم على دوائر ملونة.',                  purchase_price: '18.00', rental_price_per_day: '2.50', min_players: 2, max_players: 4,  play_duration_minutes: 30,  tier: 'B', rating: 4.6 },
  { id: 13, name: 'تحدي سودوكو',      category: 'ألغاز',             description: 'لعبة ألغاز رقمية تعتمد على ملء الشبكة بالأرقام دون تكرار في الصفوف والأعمدة.',         purchase_price: '9.00',  rental_price_per_day: '1.25', min_players: 1, max_players: 1,  play_duration_minutes: 45,  tier: 'B', rating: 4.5 },
  { id: 14, name: 'العقل المدبر',     category: 'ألغاز',             description: 'لعبة استنتاج تعتمد على اكتشاف تسلسل الألوان السري باستخدام التخمين والتحليل.',          purchase_price: '14.00', rental_price_per_day: '2.00', min_players: 2, max_players: 2,  play_duration_minutes: 30,  tier: 'B', rating: 4.6 },
  { id: 15, name: 'طاولة الزهر',      category: 'كلاسيكيات',         description: 'لعبة الطاولة التقليدية التي تعتمد على النرد وتحريك الأحجار وإخراجها.',                  purchase_price: '17.00', rental_price_per_day: '2.50', min_players: 2, max_players: 2,  play_duration_minutes: 40,  tier: 'B', rating: 4.7 },
  { id: 16, name: 'ديكسيت',           category: 'عائلية',            description: 'لعبة خيالية تعتمد على وصف الصور وتخمين البطاقة التي اختارها الراوي.',                   purchase_price: '30.00', rental_price_per_day: '3.50', min_players: 3, max_players: 6,  play_duration_minutes: 35,  tier: 'B', rating: 4.8 },
  { id: 17, name: 'سيكوينس',          category: 'عائلية',            description: 'لعبة لوحية تجمع بين أوراق اللعب وتكوين تسلسلات من الرموز على اللوحة.',                   purchase_price: '25.00', rental_price_per_day: '3.00', min_players: 2, max_players: 12, play_duration_minutes: 40,  tier: 'B', rating: 4.7 },
  { id: 18, name: 'سكرابل',           category: 'كلمات وثقافة عامة', description: 'لعبة كلمات تعتمد على تكوين الكلمات باستخدام الأحرف وجمع النقاط.',                       purchase_price: '24.00', rental_price_per_day: '3.00', min_players: 2, max_players: 4,  play_duration_minutes: 60,  tier: 'B', rating: 4.6 },
  // Tier C
  { id: 19, name: 'ريسك',             category: 'استراتيجية',        description: 'لعبة حربية استراتيجية تعتمد على السيطرة على المناطق والتخطيط للهجمات والدفاع.',          purchase_price: '38.00', rental_price_per_day: '4.00', min_players: 2, max_players: 6,  play_duration_minutes: 150, tier: 'C', rating: 4.7 },
  { id: 20, name: 'شطرنج',            category: 'كلاسيكيات',         description: 'لعبة شطرنج استراتيجية تعتمد على التخطيط والتكتيك ومحاولة تحقيق كش ملك.',               purchase_price: '22.00', rental_price_per_day: '3.00', min_players: 2, max_players: 2,  play_duration_minutes: 60,  tier: 'C', rating: 4.9 },
  { id: 21, name: 'تريفيال بيرسوت',  category: 'كلمات وثقافة عامة', description: 'لعبة معلومات عامة تتضمن أسئلة متنوعة في مجالات المعرفة المختلفة.',                      purchase_price: '32.00', rental_price_per_day: '4.00', min_players: 2, max_players: 6,  play_duration_minutes: 60,  tier: 'C', rating: 4.8 },
  { id: 22, name: 'الوباء',           category: 'تعاونية',           description: 'لعبة تعاونية يعمل فيها الفريق معاً لإيقاف انتشار الأوبئة وإنقاذ البشرية.',             purchase_price: '45.00', rental_price_per_day: '5.50', min_players: 2, max_players: 4,  play_duration_minutes: 60,  tier: 'C', rating: 4.9 },
  { id: 23, name: 'الجزيرة المحرمة',  category: 'تعاونية',           description: 'لعبة مغامرة تعاونية يسعى اللاعبون فيها للهروب من جزيرة تغرق.',                          purchase_price: '28.00', rental_price_per_day: '3.50', min_players: 2, max_players: 4,  play_duration_minutes: 45,  tier: 'C', rating: 4.8 },
  { id: 24, name: 'كود نيمز',         category: 'كلمات وثقافة عامة', description: 'لعبة كلمات جماعية تعتمد على إعطاء تلميحات لاكتشاف بطاقات الفريق وتجنب بطاقة القاتل.',  purchase_price: '26.00', rental_price_per_day: '3.00', min_players: 4, max_players: 10, play_duration_minutes: 30,  tier: 'C', rating: 4.8 },
]

const TIER_COLORS: Record<'A' | 'B' | 'C', string> = {
  A: '#F3BA5A',
  B: '#C27D93',
  C: '#4E498E',
}

/* ══════════════════════════════════════════
   بيانات الباقات
══════════════════════════════════════════ */
type PlanId = 'lamma' | 'sabra' | 'mohtarifin'
type TabId = 'b2c' | 'b2b'
interface TierAlloc { tier: 'A' | 'B' | 'C'; count: number }

interface Plan {
  id: PlanId
  nameAr: string; nameEn: string
  tagAr: string; tagEn: string
  priceAr: string; priceEn: string
  descAr: string; descEn: string
  tierLabel: string
  tiers: TierAlloc[]
  featuresAr: string[]; featuresEn: string[]
  highlight?: boolean
  highlightLabelAr?: string; highlightLabelEn?: string
}

const B2C_PLANS: Plan[] = [
  {
    id: 'lamma', nameAr: 'باقة اللمة', nameEn: 'Al-Lamma Plan',
    tagAr: 'الأكثر طلباً للعيلة', tagEn: 'Most popular for families',
    priceAr: '٦٥,٠٠٠', priceEn: '65,000',
    descAr: 'مثالية لسهرات نهاية الأسبوع الحقيقية مع العيلة أو كم رفيق.',
    descEn: 'Perfect for real weekend nights with family or a few friends.',
    tierLabel: 'حصتك الأسبوعية (٢ ألعاب):',
    tiers: [{ tier: 'A', count: 1 }, { tier: 'B', count: 1 }, { tier: 'C', count: 0 }],
    featuresAr: ['لعبتين أسبوعياً (١ من فئة A + ١ من فئة B)', 'تبديل مجاني كل أسبوع', 'توصيل واستلام مجاني ضمن المدينة', 'تأمين شامل ضد ضياع القطع الصغيرة'],
    featuresEn: ['2 games/week (1A + 1B)', 'Free weekly swap', 'Free delivery & pickup within the city', 'Full coverage against lost small pieces'],
  },
  {
    id: 'sabra', nameAr: 'باقة السهرة', nameEn: 'Al-Sahra Plan',
    tagAr: 'أقوى قيمة وتنوع', tagEn: 'Best value & variety',
    priceAr: '٩٥,٠٠٠', priceEn: '95,000',
    descAr: 'خلي سهراتك مؤلفة من تشكيلة متنوعة تجمع التحدي، الذكاء، والضحك.',
    descEn: 'Build your nights around a mix of challenge, wit, and laughter.',
    tierLabel: 'حصتك الأسبوعية (٣ ألعاب):',
    tiers: [{ tier: 'A', count: 1 }, { tier: 'B', count: 1 }, { tier: 'C', count: 1 }],
    featuresAr: ['٣ ألعاب أسبوعياً (١A + ١B + ١C)', 'أولوية حجز الألعاب الجديدة والحصرية', 'توصيل واستلام مجاني بأي وقت تختاره', 'دعم فوري لشرح القوانين فيديو إذا احتجت'],
    featuresEn: ['3 games/week (1A + 1B + 1C)', 'Priority on new & exclusive titles', 'Free delivery & pickup any time', 'Instant video rule-explanation support'],
    highlight: true, highlightLabelAr: 'الأكثر اختياراً 🔥', highlightLabelEn: 'Most chosen 🔥',
  },
  {
    id: 'mohtarifin', nameAr: 'باقة المحترفين', nameEn: 'Pro Plan',
    tagAr: 'لعشاق التحدي الكبير', tagEn: 'For hardcore gamers',
    priceAr: '١٣٥,٠٠٠', priceEn: '135,000',
    descAr: 'للمجموعات الكبيرة وعشاق الألعاب الاستراتيجية والسهرات الطويلة.',
    descEn: 'For large groups, strategy lovers, and long game nights.',
    tierLabel: 'حصتك الأسبوعية (٥ ألعاب):',
    tiers: [{ tier: 'A', count: 2 }, { tier: 'B', count: 2 }, { tier: 'C', count: 1 }],
    featuresAr: ['٥ ألعاب أسبوعياً (٢A + ٢B + ١C)', 'إمكانية تمديد لعبة للأسبوع اللي بعده بسهولة', 'هدية إضافية (لعبة ورقية خفيفة) كل شهر', 'توصيل VIP مجاني وسريع'],
    featuresEn: ['5 games/week (2A + 2B + 1C)', 'Easy one-click extension to next week', 'Monthly bonus light card game gift', 'Fast free VIP delivery'],
  },
]

const B2B_PLANS: Plan[] = [
  {
    id: 'sabra', nameAr: 'باقة المقاهي الشريكة (مكتبة ألعاب متجددة)', nameEn: 'Partner Café Plan (Rotating Game Library)',
    tagAr: 'شراكة المقاهي والكافيهات', tagEn: 'Café & Coffee Shop Partnership',
    priceAr: '٢٨٠,٠٠٠', priceEn: '280,000',
    descAr: 'حوّل مقهاك لوجهة مفضلة للشباب والعائلات! منوّطرك مكتبة ألعاب متجددة أسبوعياً مع دعم كامل وترويج على منصتنا.',
    descEn: 'Turn your café into the go-to spot for youth and families! We manage a rotating weekly game library with full support and promotion on our platform.',
    tierLabel: 'حصتك الأسبوعية:',
    tiers: [{ tier: 'A', count: 2 }, { tier: 'B', count: 2 }, { tier: 'C', count: 2 }],
    featuresAr: [
      '٦ ألعاب متنوعة أسبوعياً (٢ فئة A + ٢ فئة B + ٢ فئة C)',
      'تبديل دوري أسبوعي للمحافظة على حماس الزبائن',
      'بطاقات شرح مبسطة بالعربي لكل طاولة',
      'إدراج المقهى في دليل مقاهي "كرت ونرد" وتفعيل الحجز المباشر',
    ],
    featuresEn: [
      '6 varied games/week (2 Tier A + 2 Tier B + 2 Tier C)',
      'Weekly rotation to keep customer excitement fresh',
      'Arabic rule cards for every table',
      'Listed in Kart W Nard café directory with direct booking enabled',
    ],
    highlight: true, highlightLabelAr: 'شراكة المقاهي 🏆', highlightLabelEn: 'Café Partnership 🏆',
  },
]

/* ══════════════════════════════════════════
   الصفحة الرئيسية
══════════════════════════════════════════ */

/**
 * يحوّل باقة حقيقية من السيرفر لشكل Plan المستعمل بالواجهة.
 * max_c_games = عدد ألعاب فئة C؛ باقي الكمية (بعد طرح C) تُوزّع بالتساوي على A وB.
 */
function packageToPlan(pkg: Package): Plan {
  const c = pkg.max_c_games
  const remaining = pkg.games_per_week - c
  const b = Math.floor(remaining / 2)
  const a = remaining - b

  const price = Number(pkg.monthly_price).toLocaleString('en-US')

  return {
    id: pkg.name as PlanId,
    nameAr: pkg.name,
    nameEn: pkg.name,
    tagAr: `${pkg.games_per_week} ألعاب أسبوعياً`,
    tagEn: `${pkg.games_per_week} games per week`,
    priceAr: price,
    priceEn: price,
    descAr: `${pkg.games_per_week} ألعاب من اختيارك تصلك كل أسبوع لمدة شهر (4 توصيلات).`,
    descEn: `${pkg.games_per_week} games of your choice delivered every week for a full month (4 deliveries).`,
    tierLabel: `حصتك الأسبوعية (${pkg.games_per_week} ${pkg.games_per_week === 1 ? 'لعبة' : 'ألعاب'}):`,
    tiers: [
      { tier: 'A' as const, count: a },
      { tier: 'B' as const, count: b },
      { tier: 'C' as const, count: c },
    ],
    featuresAr: [
      `${pkg.games_per_week} ${pkg.games_per_week === 1 ? 'لعبة' : 'ألعاب'} أسبوعياً (يمكن اختيار حتى ${c} من فئة C)`,
      'تبديل مجاني كل أسبوع قبل التوصيل بـ 24 ساعة',
      'توصيل واستلام مجاني',
      'دفع عند التوصيل',
    ],
    featuresEn: [
      `${pkg.games_per_week} game${pkg.games_per_week === 1 ? '' : 's'} per week (up to ${c} Tier C)`,
      'Free weekly swap up to 24h before delivery',
      'Free delivery & pickup',
      'Cash on delivery',
    ],
  }
}
export default function Subscriptions() {
  const { t } = usePreferences()
  usePageMeta(
    t('اشتراكات كرت ونرد', 'Kart W Nard Subscriptions'),
    t('اشترك بباقة أسبوعية وتلاقي ألعاب جديدة عند بابك كل أسبوع.', 'Subscribe to a weekly plan and find new games at your door every week.'),
  )

  const [tab, setTab] = useState<TabId>('b2c')
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

  /* باقات B2C الحقيقية من السيرفر */
  const b2cPackages = useAsync((signal) => packagesApi.list('B2C', signal), [])
  const b2cPlans = (b2cPackages.data ?? []).map(packageToPlan)

  /* B2C_PLANS الثابتة تُستعمل كـ fallback لحين تحميل السيرفر */
  const plans = tab === 'b2c'
    ? (b2cPlans.length > 0 ? b2cPlans : (b2cPackages.loading ? [] : B2C_PLANS))
    : B2B_PLANS

  useScrollTop(selectedPlan)

  if (selectedPlan) {
    return <SubscriptionWizard plan={selectedPlan} onBack={() => setSelectedPlan(null)} />
  }

  return (
    <div className="subs-page">
      <div className="subs-header">
        <p className="subs-eyebrow"><Sparkle size={13} weight="fill" /> {t('اشتراك واحد… وكل أسبوع جو جديد!', 'One subscription… a new vibe every week!')}</p>
        <h1 className="subs-title">{t('اشتراكات كرت ونرد', 'Kart W Nard Subscriptions')}</h1>
        <p className="subs-subtitle">{t('سواء كنت عم تدور على متعة أسبوعية لعيلتك وأصحابك، أو بدك ترفع مستوى مقهاك بمكتبة ألعاب متجددة.', 'Whether you want weekly fun for family and friends, or want to level up your café with a fresh game library.')}</p>
        <div className="subs-tabs">
          <button className={`subs-tab${tab === 'b2b' ? ' active' : ''}`} onClick={() => setTab('b2b')}>☕ {t('اشتراكات المقاهي (B2B)', 'Cafés (B2B)')}</button>
          <button className={`subs-tab${tab === 'b2c' ? ' active' : ''}`} onClick={() => setTab('b2c')}>👨‍👩‍👧 {t('اشتراكات الأفراد (B2C)', 'Individual (B2C)')}</button>
        </div>
      </div>

      {tab === 'b2b' ? (
        <B2BSection />
      ) : b2cPackages.loading && !b2cPackages.data ? (
        /* سكيلتون بسيط ريثما بتيجي الباقات */
        <div className="subs-plans">
          {[1, 2, 3].map((i) => (
            <div key={i} className="subs-plan" style={{ opacity: 0.4, pointerEvents: 'none', minHeight: 300 }} />
          ))}
        </div>
      ) : (
        <div className="subs-plans">
          {plans.map((plan: any) => (
            <PlanCard key={plan.id} plan={plan} onSelect={() => setSelectedPlan(plan)} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════
   قسم المقاهي B2B — باقة + Demo + نموذج
══════════════════════════════════════════ */

/* بيانات Demo للمقهى النموذجي */
const DEMO_CAFE = {
  nameAr: 'مقهى الياسمين الدمشقي',
  nameEn: 'Damascene Jasmine Café',
  locationAr: 'دمشق - الشعلان - مقابل حديقة السبكي - 16 طاولة',
  locationEn: 'Damascus - Sha\'alan - Opposite Al-Sibki Park - 16 tables',
  phoneAr: 'المالك: تامر الخطيب | 0933888999',
  phoneEn: 'Owner: Tamer Al-Khateeb | 0933888999',
  statusAr: '✅ مقبول ومفعّل',
  statusEn: '✅ Approved & Active',
  tierLabelAr: '🎯 تم تفعيل باقة المقهى! اختار ألعاب الأسبوع (٢ فئة A + ٢ فئة B + ٢ فئة C):',
  tierLabelEn: '🎯 Café plan activated! Choose this week\'s games (2A + 2B + 2C):',
  tiersAr: [
    { tier: 'A' as const, current: 2, max: 2 },
    { tier: 'B' as const, current: 3, max: 2 },
    { tier: 'C' as const, current: 2, max: 2 },
  ],
  games: [
    { name: 'Catan', nameAr: 'كاتان', tier: 'C' as const, emoji: '🏰' },
    { name: 'UNO Flip', nameAr: 'أونو فليب', tier: 'A' as const, emoji: '🃏' },
    { name: 'Dixit', nameAr: 'ديكسيت', tier: 'B' as const, emoji: '🎨' },
    { name: 'Codenames', nameAr: 'كود نيمز', tier: 'B' as const, emoji: '🕵️' },
    { name: 'Azul', nameAr: 'أزول', tier: 'C' as const, emoji: '🔷' },
    { name: 'ackaroo', nameAr: 'جاكارو خشب فاخر', tier: 'B' as const, emoji: '♟️' },
    { name: 'Exploding Kittens', nameAr: 'قطط متفجرة', tier: 'A' as const, emoji: '💥' },
    { name: 'بنك الحظ', nameAr: 'بنك الحظ - نسخة دمشق', tier: 'B' as const, emoji: '🏦' },
    { name: 'Splendor', nameAr: 'سبلندور', tier: 'C' as const, emoji: '💎' },
    { name: 'طاولة زهر', nameAr: 'طاولة زهر ملكة مقطعة', tier: 'A' as const, emoji: '🎲' },
  ],
}

const TIER_COL_DEMO: Record<'A' | 'B' | 'C', string> = {
  A: '#F3BA5A',
  B: '#C27D93',
  C: '#4E498E',
}

const CAFE_TYPES_AR = ['كافيه شبابي', 'مقهى عائلي', 'مقهى للأعمال', 'بورد جيم كافيه', 'نادي اجتماعي']
const CAFE_TYPES_EN = ['Youth Café', 'Family Café', 'Business Café', 'Board Game Café', 'Social Club']

const CITIES_AR = ['دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'دير الزور', 'الرقة', 'درعا', 'السويداء', 'القنيطرة', 'إدلب', 'أخرى']
const CITIES_EN = ['Damascus', 'Aleppo', 'Homs', 'Hama', 'Latakia', 'Tartus', 'Deir ez-Zor', 'Raqqa', "Dar'a", 'As-Suwayda', 'Quneitra', 'Idlib', 'Other']

interface CafeFormData {
  cafeName: string
  ownerName: string
  phone: string
  email: string
  city: string
  cafeType: string
  tableCount: string
  address: string
  notes: string
}

function B2BSection() {
  const { t, language } = usePreferences()
  const { notify } = useToast()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const plan = B2B_PLANS[0]

  const [form, setForm] = useState<CafeFormData>({
    cafeName: '',
    ownerName: '',
    phone: '',
    email: '',
    city: '',
    cafeType: '',
    tableCount: '',
    address: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isValid = form.cafeName.trim() && form.ownerName.trim() && form.phone.trim() && form.city

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  /* إرسال حقيقي للباك إند: POST /cafe-applications (يلزم تسجيل دخول زبون) */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return

    if (!user) {
      notify(t('سجّل دخول أولاً لتقدر تقدم طلب انضمام مقهاك.', 'Log in first to submit your café application.'))
      navigate('/login?next=/subscriptions')
      return
    }
    if (isAdmin) {
      notify(t('حسابات الإدارة ما بتقدم طلبات انضمام.', "Admin accounts can't submit applications."))
      return
    }

    setSubmitting(true)
    try {
      /* الحقول الإضافية (المالك، النوع، الطاولات، الإيميل، الملاحظات) بتنضم بالوصف */
      const descriptionParts = [
        form.ownerName.trim() && t(`المالك: ${form.ownerName.trim()}`, `Owner: ${form.ownerName.trim()}`),
        form.email.trim() && `Email: ${form.email.trim()}`,
        form.cafeType && t(`النوع: ${form.cafeType}`, `Type: ${form.cafeType}`),
        form.tableCount && t(`عدد الطاولات: ${form.tableCount}`, `Tables: ${form.tableCount}`),
        form.notes.trim(),
      ].filter(Boolean).join(' — ')

      await cafeApplicationsApi.submit({
        name: form.cafeName.trim(),
        description: descriptionParts || undefined,
        opens_at: '09:00',
        closes_at: '23:00',
        address: `${form.address.trim()}${form.city ? `، ${form.city}` : ''}`,
        phone: form.phone.trim(),
      })

      setSubmitted(true)
      notify(
        t('تم إرسال طلبك بنجاح! سيتواصل معك فريقنا خلال 24 ساعة.', 'Your request was sent! Our team will contact you within 24 hours.'),
        'success',
      )
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const cafeTypes = language === 'en' ? CAFE_TYPES_EN : CAFE_TYPES_AR
  const cities = language === 'en' ? CITIES_EN : CITIES_AR
  const features = language === 'en' ? plan.featuresEn : plan.featuresAr

  return (
    <div className="b2b-section">
      {/* ── الباقة الوحيدة ── */}
      <div className="b2b-plan-row">
        {/* يسار: السعر + الفئات */}
        <div className="b2b-plan-left">
          <div className="b2b-plan-icons">☕🎲</div>
          <div className="b2b-plan-price-wrap">
            <span className="b2b-plan-price">{plan.priceAr}</span>
            <span className="b2b-plan-currency"> ل.س</span>
          </div>
          <div className="b2b-plan-period">{t('شهرياً (تبديل أسبوعي)', 'Monthly (weekly swap)')}</div>
          <div className="b2b-plan-tiers-row">
            {(['A', 'B', 'C'] as const).map((tier) => {
              const alloc = plan.tiers.find((x) => x.tier === tier)
              return (
                <div key={tier} className="b2b-tier-pill">
                  <span className="b2b-tier-badge" style={{ background: TIER_COLORS[tier] }}>{t('فئة', 'Tier')} {tier}</span>
                  <span className="b2b-tier-num">{alloc?.count ?? 0}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* يمين: الاسم + الوصف + المميزات */}
        <div className="b2b-plan-right">
          <span className="b2b-plan-tag">{t(plan.tagAr, plan.tagEn)}</span>
          <h2 className="b2b-plan-name">{t(plan.nameAr, plan.nameEn)}</h2>
          <p className="b2b-plan-desc">{t(plan.descAr, plan.descEn)}</p>
          <ul className="b2b-plan-features">
            {features.map((f, i) => (
              <li key={i}>
                <Star size={14} weight="fill" className="b2b-star" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── القسم السفلي: النموذج + Demo ── */}
      <div className="b2b-bottom-row">
        {/* النموذج — يسار */}
        <div className="b2b-form-panel">
          <h2 className="b2b-form-title">{t('قدّم طلب اشتراك لمقهاك', 'Apply for a Café Subscription')}</h2>
          <p className="b2b-form-sub">{t('بعد إرسال الطلب، بيتم مراجعته من فريقنا وتفعيل باقة المقهى مباشرة.', 'After submitting, our team reviews and activates your café plan directly.')}</p>

          {submitted ? (
            <div className="b2b-form-success">
              <span className="b2b-form-success-icon">✅</span>
              <h3>{t('تم إرسال طلبك!', 'Request Sent!')}</h3>
              <p>{t('سيتواصل معك فريقنا خلال 24 ساعة لتأكيد تفاصيل الشراكة.', 'Our team will contact you within 24 hours to confirm partnership details.')}</p>
            </div>
          ) : (
            <form className="b2b-form" onSubmit={handleSubmit}>
              <div className="b2b-form-row">
                <div className="b2b-field">
                  <label className="b2b-label">{t('اسم المقهى *', 'Café Name *')}</label>
                  <input
                    name="cafeName" value={form.cafeName} onChange={handleChange}
                    className="b2b-input" required
                    placeholder={t('مثال: مقهى الياسمين', 'e.g. Jasmine Café')}
                  />
                </div>
                <div className="b2b-field">
                  <label className="b2b-label">{t('اسم المالك / المدير *', 'Owner / Manager *')}</label>
                  <input
                    name="ownerName" value={form.ownerName} onChange={handleChange}
                    className="b2b-input" required
                    placeholder={t('الاسم الكامل', 'Full Name')}
                  />
                </div>
              </div>

              <div className="b2b-form-row">
                <div className="b2b-field">
                  <label className="b2b-label">{t('رقم الموبايل *', 'Phone Number *')}</label>
                  <input
                    name="phone" value={form.phone} onChange={handleChange}
                    className="b2b-input" required type="tel"
                    placeholder="09XXXXXXXX"
                    dir="ltr"
                  />
                </div>
                <div className="b2b-field">
                  <label className="b2b-label">{t('البريد الإلكتروني', 'Email Address')}</label>
                  <input
                    name="email" value={form.email} onChange={handleChange}
                    className="b2b-input" type="email"
                    placeholder="cafe@example.com"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="b2b-form-row b2b-form-row--3">
                <div className="b2b-field">
                  <label className="b2b-label">{t('المدينة *', 'City *')}</label>
                  <CustomSelect
                    placeholder={t('اختر المدينة', 'Select City')}
                    value={form.city}
                    options={cities.map((c) => ({ label: c, value: c }))}
                    onChange={(v) => setForm((p) => ({ ...p, city: v }))}
                    ariaLabel={t('المدينة', 'City')}
                  />
                </div>
                <div className="b2b-field">
                  <label className="b2b-label">{t('نوع المقهى', 'Café Type')}</label>
                  <CustomSelect
                    placeholder={t('اختر النوع', 'Select Type')}
                    value={form.cafeType}
                    options={cafeTypes.map((c) => ({ label: c, value: c }))}
                    onChange={(v) => setForm((p) => ({ ...p, cafeType: v }))}
                    ariaLabel={t('نوع المقهى', 'Café Type')}
                  />
                </div>
                <div className="b2b-field">
                  <label className="b2b-label">{t('عدد الطاولات', 'Table Count')}</label>
                  <input
                    name="tableCount" value={form.tableCount} onChange={handleChange}
                    className="b2b-input" type="number" min="1" max="200"
                    placeholder="12"
                  />
                </div>
              </div>

              <div className="b2b-field">
                <label className="b2b-label">{t('العنوان الكامل *', 'Full Address *')}</label>
                <input
                  name="address" value={form.address} onChange={handleChange}
                  className="b2b-input" required
                  placeholder={t('الحي، الشارع، أقرب معلم', 'Neighborhood, Street, Nearest Landmark')}
                />
              </div>

              <div className="b2b-field">
                <label className="b2b-label">{t('ملاحظات إضافية', 'Additional Notes')}</label>
                <textarea
                  name="notes" value={form.notes} onChange={handleChange}
                  className="b2b-input b2b-textarea"
                  placeholder={t('أي تفاصيل حابب تشاركها معنا...', 'Any details you\'d like to share with us...')}
                  rows={3}
                />
              </div>

              <button type="submit" className="b2b-submit-btn" disabled={!isValid || submitting}>
                <PaperPlaneTilt size={18} weight="fill" />
                {submitting ? t('جارٍ الإرسال...', 'Submitting...') : t('إرسال طلب انضمام المقهى', 'Submit Café Application')}
              </button>
            </form>
          )}
        </div>

        {/* Demo — حالة طلبات المقاهي — يمين */}
        <div className="b2b-demo-panel">
          <div className="b2b-demo-header">
            <h2 className="b2b-demo-title">{t('حالة طلبات المقاهي', 'Café Applications Status')}</h2>
            <span className="b2b-demo-badge"><Info size={12} weight="fill" /> {t('محاكاة موافقة الإدارة (Demo)', 'Admin Approval Simulation (Demo)')}</span>
          </div>

          <div className="b2b-demo-cafe-card">
            <div className="b2b-demo-status">{t(DEMO_CAFE.statusAr, DEMO_CAFE.statusEn)}</div>
            <h3 className="b2b-demo-cafe-name">{t(DEMO_CAFE.nameAr, DEMO_CAFE.nameEn)}</h3>
            <p className="b2b-demo-cafe-loc">
              <MapPin size={12} weight="fill" /> {t(DEMO_CAFE.locationAr, DEMO_CAFE.locationEn)}
            </p>
            <p className="b2b-demo-cafe-phone">
              <Phone size={12} weight="fill" /> {t(DEMO_CAFE.phoneAr, DEMO_CAFE.phoneEn)}
            </p>

            <p className="b2b-demo-tier-label">{t(DEMO_CAFE.tierLabelAr, DEMO_CAFE.tierLabelEn)}</p>
            <div className="b2b-demo-tiers">
              {DEMO_CAFE.tiersAr.map((t2) => (
                <span
                  key={t2.tier}
                  className={`b2b-demo-tier-chip${t2.current > t2.max ? ' over' : ''}`}
                  style={{ borderColor: TIER_COL_DEMO[t2.tier] }}
                >
                  <span className="b2b-demo-tier-dot" style={{ background: TIER_COL_DEMO[t2.tier] }} />
                  {t('فئة', 'Tier')} {t2.tier}: {t2.current}/{t2.max}
                </span>
              ))}
            </div>

            <div className="b2b-demo-games-grid">
              {DEMO_CAFE.games.map((g) => (
                <div key={g.name} className="b2b-demo-game-chip" style={{ borderColor: TIER_COL_DEMO[g.tier] + '55' }}>
                  <span className="b2b-demo-game-emoji">{g.emoji}</span>
                  <span className="b2b-demo-game-name">{t(g.nameAr, g.name)}</span>
                  <span className="b2b-demo-game-tier" style={{ color: TIER_COL_DEMO[g.tier] }}>({t('فئة', 'Tier')} {g.tier})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


function PlanCard({ plan, onSelect }: { plan: Plan; onSelect: () => void }) {
  const { t, language } = usePreferences()
  const features = language === 'en' ? plan.featuresEn : plan.featuresAr

  return (
    <div className={`subs-plan${plan.highlight ? ' highlight' : ''}`}>
      {plan.highlight && <div className="subs-plan-badge">{t(plan.highlightLabelAr!, plan.highlightLabelEn!)}</div>}
      <p className="subs-plan-tag">{t(plan.tagAr, plan.tagEn)}</p>
      <h2 className="subs-plan-name">{t(plan.nameAr, plan.nameEn)}</h2>
      <p className="subs-plan-price">
        <span className="subs-plan-amount">{plan.priceAr}</span>
        <span className="subs-plan-currency"> ل.س</span>
        <span className="subs-plan-period">/ {t('أسبوعياً', 'week')}</span>
      </p>
      <p className="subs-plan-desc">{t(plan.descAr, plan.descEn)}</p>
      <div className="subs-plan-tiers">
        <span className="subs-plan-tiers-label">{plan.tierLabel}</span>
        <div className="subs-plan-tiers-grid">
          {(['A', 'B', 'C'] as const).map((tier) => {
            const alloc = plan.tiers.find((x) => x.tier === tier)
            return (
              <div key={tier} className="subs-tier-item">
                <span className="subs-tier-badge" style={{ background: TIER_COLORS[tier] }}>{t('فئة', 'Tier')} {tier}</span>
                <span className="subs-tier-count">{alloc?.count ?? 0} {t('لعبة', 'game')}</span>
              </div>
            )
          })}
        </div>
      </div>
      <ul className="subs-plan-features">
        {features.map((f, i) => (
          <li key={i}><CheckCircle size={15} weight="fill" className="subs-check" />{f}</li>
        ))}
      </ul>
      <button className="subs-plan-btn" onClick={onSelect}>
        {plan.highlight ? t('الباقة المختارة حالياً ✓', 'Currently selected ✓') : <>{t('اختار هالباقة', 'Choose this plan')} <ArrowLeft size={14} className="dir-flip" /></>}
      </button>
    </div>
  )
}

/* ══════════════════════════════════════════
   Wizard
══════════════════════════════════════════ */
type WizardStep = 1 | 2 | 3 | 4

function SubscriptionWizard({ plan, onBack }: { plan: Plan; onBack: () => void }) {
  const { t } = usePreferences()
  const [step, setStep] = useState<WizardStep>(2)
  const [selectedGames, setSelectedGames] = useState<Record<'A' | 'B' | 'C', number[]>>({ A: [], B: [], C: [] })
  const [deliveryDate, setDeliveryDate] = useState('')
  const today = new Date().toISOString().split('T')[0]

  /* كتالوج الألعاب الحقيقي من السيرفر — يلزم تسجيل دخول */
  const catalogAsync = useAsync((signal) => subscriptionsApi.catalog(signal), [])
  /* الكتالوج: { A: [...], B: [...], C: [...] } — نرجع للثابت كـ fallback */
  const catalog = catalogAsync.data ?? null

  const totalSelected = Object.values(selectedGames).flat().length
  const totalRequired = plan.tiers.reduce((s, t) => s + t.count, 0)

  useScrollTop(step)

  const stepLabels = [
    t('1. اختيار الباقة', '1. Choose plan'),
    t('2. اختيار الألعاب', '2. Choose games'),
    t('3. موعد التوصيل', '3. Delivery date'),
    t('4. التأكيد', '4. Confirm'),
  ]

  return (
    <div className="subs-wizard-page">
      <div className="subs-wizard-header">
        <div className="subs-wizard-title-wrap">
          <span className="subs-wizard-eyebrow">{t('تخصيص اشتراكك', 'Customize your subscription')}</span>
          <h1 className="subs-wizard-title">{t(`جهّز صندوقك لـ "${plan.nameAr}"`, `Set up your "${plan.nameEn}" box`)}</h1>
        </div>
        <div className="subs-wizard-steps">
          {stepLabels.map((label, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="subs-wizard-step-sep">←</span>}
              <span
                className={`subs-wizard-step${step === i + 1 ? ' active' : step > i + 1 ? ' done' : ''}${i === 0 ? ' plan-step' : ''}`}
                onClick={() => i === 0 && onBack()}
                style={i === 0 ? { cursor: 'pointer' } : {}}
              >
                {label}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {step === 2 && (
        <StepGames
          plan={plan}
          selectedGames={selectedGames}
          catalog={catalog}
          catalogLoading={catalogAsync.loading}
          onToggle={(tier, id) => {
            setSelectedGames((prev) => {
              const alloc = plan.tiers.find((t) => t.tier === tier)?.count ?? 0
              const current = prev[tier]
              if (current.includes(id)) return { ...prev, [tier]: current.filter((x) => x !== id) }
              if (current.length >= alloc) return prev
              return { ...prev, [tier]: [...current, id] }
            })
          }}
          onNext={() => setStep(3)}
          onBack={onBack}
        />
      )}
      {step === 3 && (
        <StepDelivery deliveryDate={deliveryDate} setDeliveryDate={setDeliveryDate} today={today}
          onNext={() => setStep(4)} onBack={() => setStep(2)} />
      )}
      {step === 4 && (
        <StepConfirm plan={plan} selectedGames={selectedGames} totalSelected={totalSelected}
          totalRequired={totalRequired} deliveryDate={deliveryDate} catalog={catalog} onBack={() => setStep(3)} />
      )}
    </div>
  )
}

/* ── خطوة ١: اختيار الألعاب ── */
function StepGames({
  plan, selectedGames, catalog, catalogLoading, onToggle, onNext, onBack,
}: {
  plan: Plan
  selectedGames: Record<'A' | 'B' | 'C', number[]>
  catalog: import('../../lib/types').SubscriptionCatalog | null
  catalogLoading: boolean
  onToggle: (tier: 'A' | 'B' | 'C', id: number) => void
  onNext: () => void
  onBack: () => void
}) {
  const { t } = usePreferences()
  const totalSelected = Object.values(selectedGames).flat().length
  const totalRequired = plan.tiers.reduce((s, x) => s + x.count, 0)
  const tiers = (['A', 'B', 'C'] as const).filter((tier) => (plan.tiers.find((x) => x.tier === tier)?.count ?? 0) > 0)

  return (
    <div className="subs-step1">
      {/* شريط الفئات */}
      <div className="subs-tier-bar">
        {(['A', 'B', 'C'] as const).map((tier) => {
          const alloc = plan.tiers.find((x) => x.tier === tier)?.count ?? 0
          const chosen = selectedGames[tier].length
          return (
            <div key={tier} className="subs-tier-bar-item">
              <span className="subs-tier-badge" >{t('الفئة', 'Tier')} {tier}:</span>
              <span className="subs-tier-bar-count">{t(`مختارة ${chosen} / ${alloc}`, `${chosen} / ${alloc} chosen`)}</span>
            </div>
          )
        })}
      </div>

      {catalogLoading && !catalog && (
        <p className="subs-loading-note" style={{ textAlign: 'center', padding: '2rem 0' }}>
          <Info size={14} /> {t('جارٍ تحميل الألعاب…', 'Loading games…')}
        </p>
      )}

      {/* قسم كل فئة */}
      {tiers.map((tier) => {
        const alloc = plan.tiers.find((x) => x.tier === tier)?.count ?? 0
        /* إذا الكتالوج موجود نستعمله، وإلا نرجع للثابت */
        const games: (StaticGame | import('../../lib/types').SubscriptionCatalogGame)[] =
          catalog ? catalog[tier] : STATIC_GAMES.filter((g) => g.tier === tier)
        const chosen = selectedGames[tier].length
        return (
          <div key={tier} className="subs-tier-section">
            <div className="subs-tier-section-header">
              <h3 className="subs-tier-section-title">
                <span className="subs-tier-badge" style={{ background: TIER_COLORS[tier] }}>{t('الفئة', 'Tier')} {tier}</span>
                {t(`ألعاب الفئة ${tier}`, `Tier ${tier} games`)}
              </h3>
              <span className="subs-tier-section-count">{t(`المتاح: ${games.length}`, `Available: ${games.length}`)}</span>
            </div>
            <div className="subs-games-grid">
              {games.map((game) => {
                const isSelected = selectedGames[tier].includes(game.id)
                const isFull = !isSelected && chosen >= alloc
                /* نبني StaticGame-compatible object من كلا النوعين */
                const card: StaticGame = 'subscription_tier' in game
                  ? {
                      id: game.id,
                      name: game.name,
                      category: game.subscription_tier,
                      description: '',
                      purchase_price: '0',
                      rental_price_per_day: game.rental_price_per_day,
                      min_players: game.min_players,
                      max_players: game.max_players,
                      play_duration_minutes: game.play_duration_minutes,
                      tier: game.subscription_tier,
                      rating: 0,
                      primary_image_url: game.primary_image_url,
                    } as StaticGame & { primary_image_url?: string | null }
                  : game as StaticGame
                return (
                  <GameCard
                    key={game.id}
                    game={card}
                    isSelected={isSelected}
                    isDisabled={isFull}
                    onToggle={() => onToggle(tier, game.id)}
                  />
                )
              })}
            </div>
          </div>
        )
      })}

      {/* زر التالي */}
      <div className="subs-step1-footer">
        <button className="subs-btn-ghost" onClick={onBack}>
          <ArrowRight size={14} className="dir-flip" /> {t('رجوع لاختيار الباقة', 'Back to plan selection')}
        </button>
        <button className="subs-btn-primary" onClick={onNext} disabled={totalSelected < totalRequired}>
          {t(`التالي: تحديد موعد التوصيل (${totalSelected} / ${totalRequired})`, `Next: Set delivery date (${totalSelected} / ${totalRequired})`)} <ArrowLeft size={14} className="dir-flip" />
        </button>
      </div>
    </div>
  )
}

/* ── بطاقة اللعبة ── */
function GameCard({ game, isSelected, isDisabled, onToggle }: {
  game: StaticGame & { primary_image_url?: string | null }
  isSelected: boolean; isDisabled: boolean; onToggle: () => void
}) {
  const { t } = usePreferences()

  return (
    <div className={`sg-card${isSelected ? ' selected' : ''}${isDisabled ? ' disabled' : ''}`} onClick={() => !isDisabled && onToggle()}>
      {/* صورة */}
      <div className="sg-img-wrap">
        {game.primary_image_url
          ? <img src={game.primary_image_url} alt={game.name} loading="lazy" />
          : null}
        <span className="sg-available">{t('متاحة', 'Available')}</span>
        {game.rating > 0 && <span className="sg-rating"><Star size={11} weight="fill" /> {game.rating}</span>}
        <button
          type="button"
          className={`sg-fav${isSelected ? ' on' : ''}`}
          onClick={(e) => { e.stopPropagation(); !isDisabled && onToggle() }}
          aria-label={isSelected ? t('إلغاء الاختيار', 'Deselect') : t('اختيار', 'Select')}
        >
          <Heart size={14} weight={isSelected ? 'fill' : 'regular'} />
        </button>
      </div>

      {/* محتوى */}
      <div className="sg-body">
        <span className="sg-category">{game.category}</span>
        <h4 className="sg-name">{game.name}</h4>
        {game.description && <p className="sg-desc">{game.description}</p>}

        <div className="sg-meta">
          <span><UsersThree size={12} /> {game.min_players}-{game.max_players} {t('لاعبين', 'players')}</span>
          <span><Clock size={12} /> {game.play_duration_minutes} {t('دقيقة', 'min')}</span>
        </div>

        <div className="sg-prices">
          <div className="sg-price-item">
            <span className="sg-price-label">{t('استئجار من', 'Rent from')}</span>
            <span className="sg-price-val sg-price-rent">{Math.round(parseFloat(game.rental_price_per_day) * 150)} {t('ل.س/يوم', 'SYP/day')}</span>
          </div>
        </div>

        <button
          type="button"
          className={`sg-select-btn${isSelected ? ' selected' : ''}`}
          onClick={(e) => { e.stopPropagation(); !isDisabled && onToggle() }}
          disabled={isDisabled}
        >
          {isSelected ? t('✓ تم الاختيار', '✓ Selected') : t('+ اختيار اللعبة', '+ Select game')}
        </button>
      </div>
    </div>
  )
}

/* ── خطوة ٢: موعد التوصيل ── */
function StepDelivery({ deliveryDate, setDeliveryDate, today, onNext, onBack }: {
  deliveryDate: string; setDeliveryDate: (d: string) => void
  today: string; onNext: () => void; onBack: () => void
}) {
  const { t } = usePreferences()
  return (
    <div className="subs-step-card">
      <h2 className="subs-step-title">{t('إيمتى بتحب يوصلك أول صندوق؟', 'When do you want your first box?')}</h2>
      <p className="subs-step-desc">{t('التوصيل مجاني لكل المشتركين. وفيك تبدّل ألعابك أسبوعياً قبل 24 ساعة من موعد التوصيل.', 'Free delivery for all subscribers. Swap weekly up to 24h before delivery.')}</p>
      <div className="subs-step-field">
        <label className="subs-step-label"><CalendarCheck size={15} weight="duotone" />{t('تاريخ أول توصيل', 'First delivery date')}</label>
        <DatePicker value={deliveryDate} onChange={setDeliveryDate} min={today} placeholder={t('اختر تاريخ', 'Pick a date')} />
      </div>
      <div className="subs-step-actions">
        <button className="subs-btn-ghost" onClick={onBack}>
          <ArrowRight size={14} className="dir-flip" /> {t('رجوع للألعاب', 'Back to games')}
        </button>
        <button className="subs-btn-primary" onClick={onNext} disabled={!deliveryDate}>
          {t('التالي: مراجعة وتأكيد', 'Next: Review & confirm')} <ArrowLeft size={14} className="dir-flip" />
        </button>
      </div>
    </div>
  )
}

/* ── خطوة ٣: التأكيد ── */
function StepConfirm({ plan, selectedGames, totalSelected, totalRequired, deliveryDate, catalog, onBack }: {
  plan: Plan; selectedGames: Record<'A' | 'B' | 'C', number[]>
  totalSelected: number; totalRequired: number
  deliveryDate: string
  catalog: import('../../lib/types').SubscriptionCatalog | null
  onBack: () => void
}) {
  const { t } = usePreferences()
  const { notify } = useToast()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  /* نجمع كل ألعاب الكتالوج في قائمة واحدة للبحث */
  const allCatalogGames = catalog
    ? [...catalog.A, ...catalog.B, ...catalog.C]
    : null

  /* قائمة الألعاب المختارة مع بيانات الفئة */
  const chosenGames = Object.entries(selectedGames).flatMap(([tier, ids]) =>
    ids.map((id) => {
      /* نبحث أولاً بالكتالوج الحقيقي، ثم نرجع للثابت */
      const fromCatalog = allCatalogGames?.find((g) => g.id === id)
      if (fromCatalog) {
        return {
          id: fromCatalog.id,
          name: fromCatalog.name,
          tier: tier as 'A' | 'B' | 'C',
          rental_price_per_day: fromCatalog.rental_price_per_day,
        }
      }
      const fromStatic = STATIC_GAMES.find((g) => g.id === id)
      return fromStatic ? { id: fromStatic.id, name: fromStatic.name, tier: tier as 'A' | 'B' | 'C', rental_price_per_day: fromStatic.rental_price_per_day } : null
    })
  ).filter((x): x is { id: number; name: string; tier: 'A' | 'B' | 'C'; rental_price_per_day: string } => x !== null)

  /* إرسال حقيقي للباك إند: POST /subscriptions — منطابق الباقة المعروضة
     بباقة B2C من السيرفر حسب عدد الألعاب بالأسبوع (٢ / ٣ / ٥) */
  async function handleConfirm() {
    if (!user) {
      notify(t('سجّل دخول أولاً لتأكيد الاشتراك.', 'Log in first to confirm your subscription.'))
      navigate('/login?next=/subscriptions')
      return
    }
    if (isAdmin) {
      notify(t('حسابات الإدارة ما بتشترك.', "Admin accounts can't subscribe."))
      return
    }

    setSubmitting(true)
    try {
      const serverPackages = await packagesApi.list('B2C')
      const weeklyCount = plan.tiers.reduce((s, x) => s + x.count, 0)
      /* نحاول المطابقة بالاسم أولاً (لو الباقة جاية من السيرفر)، ثم بعدد الألعاب */
      const match =
        serverPackages.find((p: any) => p.name === plan.id) ??
        serverPackages.find((p: any) => p.games_per_week === weeklyCount && p.max_c_games === (plan.tiers.find((x) => x.tier === 'C')?.count ?? 0)) ??
        serverPackages.find((p: any) => p.games_per_week === weeklyCount)

      if (!match) {
        notify(t('ما لقينا باقة مطابقة على السيرفر، تواصل مع الإدارة.', 'No matching plan found on the server — contact the admin.'), 'error')
        return
      }

      const created = await subscriptionsApi.create(match.id)
      notify(
        t(
          `تم تسجيل اشتراكك (طلب #${created.id})! رح توافق عليه الإدارة ونتواصل معك لتحديد الألعاب والتوصيل.`,
          `Your subscription is registered (request #${created.id})! Our team will approve it and contact you to arrange games and delivery.`,
        ),
        'success',
      )
      navigate('/account?tab=subscriptions')
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="subs-step-card subs-step-card--wide">
      <h2 className="subs-step-title">{t('ملخص اشتراكك الأسبوعي', 'Your weekly subscription summary')}</h2>

      <div className="subs-confirm-card">
        {/* شبكة المعلومات */}
        <div className="subs-confirm-grid">
          {/* الباقة */}
          <div className="subs-confirm-cell">
            <span className="subs-confirm-label">{t('الباقة المختارة:', 'Selected plan:')}</span>
            <span className="subs-confirm-val subs-confirm-val--bold">{t(plan.nameAr, plan.nameEn)}</span>
          </div>
          {/* تاريخ أول توصيل */}
          <div className="subs-confirm-cell">
            <span className="subs-confirm-label">{t('تاريخ أول توصيل:', 'First delivery date:')}</span>
            <span className="subs-confirm-val">{deliveryDate}</span>
          </div>
          {/* طريقة الدفع */}
          <div className="subs-confirm-cell">
            <span className="subs-confirm-label">{t('طريقة الدفع:', 'Payment method:')}</span>
            <span className="subs-confirm-val subs-confirm-val--bold">{t('الدفع عند الاستلام الأسبوعي', 'Weekly cash on delivery')}</span>
          </div>
          {/* الألعاب */}
          <div className="subs-confirm-cell subs-confirm-cell--full">
            <span className="subs-confirm-label">{t('الألعاب المختارة للأسبوع الأول:', 'Games selected for first week:')}</span>
            <div className="subs-confirm-games">
              {chosenGames.map((game) => (
                <span key={game.id} className={`subs-confirm-chip subs-confirm-chip--${game.tier.toLowerCase()}`}>
                  {game.tier === 'A' ? '🎲' : game.tier === 'B' ? '🃏' : '♟️'} {game.name}
                  <span className="subs-confirm-chip-tier">{t(`(فئة ${game.tier})`, `(Tier ${game.tier})`)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* صف السعر */}
        <div className="subs-confirm-price-row">
          <span className="subs-confirm-price-label">{t('قيمة الاشتراك الأسبوعي:', 'Weekly subscription value:')}</span>
          <span className="subs-confirm-price-val">{plan.priceAr} ل.س</span>
        </div>
      </div>
      {/* موافقة الشروط */}
      <label className="subs-confirm-terms">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="subs-confirm-terms-check"
        />
        <span>{t('أوافق على شروط الاشتراك الأسبوعي والحفاظ على نظافة وسلامة قطع الألعاب.', 'I agree to the weekly subscription terms and to keep game pieces clean and safe.')}</span>
      </label>

      {/* أزرار */}
      <div className="subs-step-actions">
        <button className="subs-btn-ghost" onClick={onBack}>
          <ArrowRight size={14} className="dir-flip" /> {t('رجوع', 'Back')}
        </button>
        <button className="subs-btn-primary" onClick={handleConfirm} disabled={!agreed || submitting}>
          {submitting ? t('جارٍ الإرسال...', 'Submitting...') : t('تأكيد وتفعيل الاشتراك', 'Confirm & activate subscription')} <ArrowLeft size={14} className="dir-flip" />
        </button>
      </div>
    </div>
  )
}

