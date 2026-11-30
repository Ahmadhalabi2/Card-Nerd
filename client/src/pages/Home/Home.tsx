
import { useState } from 'react'
import {
  ArrowLeft, Bot, Clock3, Coffee, Dice5,
  ShoppingBag, ShoppingCart, Sparkles, Swords, Users, UserRound,
} from 'lucide-react'

import TestimonialsCarousel from '../../components/TestimonialsCarousel/TestimonialsCarousel'
import GamesCarousel, { type GameItem } from '../../components/GamesCarousel/GamesCarousel'
import TypesCarousel from '../../components/TypesCarousel/TypesCarousel'

// ── الصور الرئيسية ──
import heroImg from '../../assets/images/Cozy Multiplayer Board Game Night 1.svg'
import heroBox from '../../assets/images/Colorful 3D Party Game Box 1.svg'

// ── عناصر الديكور ──
import imgCard from '../../assets/images/Container.svg'
import imgCardPurple from '../../assets/images/Container (11).svg'
import imgDiceGreen3D from '../../assets/images/Container (5).svg'
import imgDiceGreenDark from '../../assets/images/Container (12).svg'
import imgDiceBrown from '../../assets/images/Container (13).svg'
import imgDiceBlue from '../../assets/images/Container (6).svg'
import imgDiceSmBlue from '../../assets/images/Group (3).svg'
import imgDiceSmPurple from '../../assets/images/Group (4).svg'
import imgUno1 from '../../assets/images/UNO and Shatty Card Fans 1.png'
import imgUno2 from '../../assets/images/UNO and Shatty Card Fans 2.png'
import imgGameBox from '../../assets/images/Container (15).svg'

import './Home.css'

const reasons = [
  {
    icon: <UserRound />,
    title: 'ألعاب الأطفال',
    text: 'وقت ممتع وتعليم بطريقة مرحة تساعدهم على تنمية الذكاء والتركيز.',
    tone: 'yellow',
  },
  {
    icon: <Users />,
    title: 'لمة الأصحاب والعيلة',
    text: 'خلّي كل قعدة إلها حكاية وضحكات وحماس وتحديات ما بتخلص.',
    tone: 'orange',
  },
  {
    icon: <Swords />,
    title: 'منطقي المنافسات',
    text: 'اختار تحديات بتخلي المنافسة غير وتكسر الجليد بين الضيوف من أول دقيقة.',
    tone: 'purple',
  },
  {
    icon: <Coffee />,
    title: 'المقاهي',
    text: 'فضّي تجربة جديدة مع أصحابك وخلي طاولات القهوة تنبض بالحماس والتفاعل.',
    tone: 'blue',
  },
]

const types = [
  {
    icon: '♜',
    name: 'استراتيجية',
    desc: 'خطط بذكاء وخلي كل حركة محسوبة. بناء حضارات، ومفاوضات حماسية.',
    tone: 'orange' as const,
    to: '#games',
  },
  {
    icon: '✣',
    name: 'ألغاز',
    desc: 'فك شفرات، اختبر ذكاءك وتحدّى أصحابك بتحديات تشغّل الذهن.',
    tone: 'blue' as const,
    to: '#games',
  },
  {
    icon: '♟',
    name: 'أطفال',
    desc: 'ألعاب آمنة ومسلية بتنمّي المهارة والذكاء مع جو مرح.',
    tone: 'yellow' as const,
    to: '#games',
  },
  {
    icon: '🎭',
    name: 'حفلات ولمّات',
    desc: 'ضحك ومنافسة، أسئلة وتحديات بتجمع كل الأصحاب ما بتُنسى.',
    tone: 'muted' as const,
    to: '#games',
  },
]

const games = [
  {
    icon: '🃏',
    image: imgGameBox,
    title: 'أونو (شرارة الألوان)',
    tag: 'حفلات ولمّات',
    players: '2-8 لاعبين',
    time: '60-90 دقيقة',
    age: '+7',
    buy: '2800 ل.س',
    rent: '150 ل.س/يوم',
    desc: 'لعبة بطاقات سريعة وممتعة مليانة ألوان وتحديات مع حركات تقلب اللعب.',
  },
  {
    icon: '🎭',
    image: imgGameBox,
    title: 'مين أنا؟',
    tag: 'ضحك وتحدّي',
    players: '3-8 لاعبين',
    time: '15-30 دقيقة',
    age: '+10',
    buy: '2200 ل.س',
    rent: '120 ل.س/يوم',
    desc: 'خمن الشخصية قبل ما يخلص الوقت، واسأل أسئلة ذكية لتوصل للحل.',
  },
  {
    icon: '🧠',
    image: imgGameBox,
    title: 'تحدّي الذاكرة',
    tag: 'خفيفة وسريعة',
    players: '2-6 لاعبين',
    time: '10-20 دقيقة',
    age: '+6',
    buy: '1800 ل.س',
    rent: '100 ل.س/يوم',
    desc: 'اختبر ذاكرتك وتحدى أصحابك بجولات قصيرة مليانة مفاجآت.',
  },
  {
    icon: '🎲',
    image: imgGameBox,
    title: 'تحدّي الأصدقاء',
    tag: 'الأكثر لعباً',
    players: '2-10 لاعبين',
    time: '30-45 دقيقة',
    age: '+8',
    buy: '2500 ل.س',
    rent: '140 ل.س/يوم',
    desc: 'منافسة جماعية فيها حماس وضحك وأسئلة بتجمع كل الرفقة.',
  },
]

const places = [1, 2]

const steps = [
  {
    n: '1',
    title: 'اختار لعبتك',
    desc: 'تصفح مكتبتنا أو جرّب اختيار «محتار» لنلاقي اللعبة الأنسب لجوّكم.',
  },
  {
    n: '2',
    title: 'جهّز اللمة',
    desc: 'حدد عدد اللاعبين والوقت المناسب واجمع أصحابك.',
  },
  {
    n: '3',
    title: 'استلم لعبتك',
    desc: 'اختار التوصيل أو الاستلام وخلّي لعبتك توصلك بسهولة.',
  },
  {
    n: '4',
    title: 'ابدأ اللعب',
    desc: 'عيش أجواء التحدي والضحك وخلي اللمة ذكرى حلوة.',
  },
]

const testimonials = [
  {
    name: 'محمد الحمصي',
    initials: 'مح',
    game: 'الشفرة السرية (كود تيمز)',
    text: 'استأجرنا اللعبة لعزيمة العيلة وكانت أحلى فقرة بالسّهرة! الترتيب والنظافة ممتازين.',
  },
  {
    name: 'دانا مراد',
    initials: 'دم',
    game: 'مغامرة اللمة السعيدة',
    text: 'اختيار "محتار" ساعدنا نلاقي لعبة مناسبة لكل الموجودين، والسهرة كانت غير شكل.',
  },
  {
    name: 'سارة أحمد',
    initials: 'سأ',
    game: 'تحدّي الأصدقاء',
    text: 'صار عنا مكان نلاقي فيه أفكار ألعاب جديدة ونرتب للمة الأصحاب بسهولة وبسعر خاص!',
  },
  {
    name: 'نور علي',
    initials: 'نع',
    game: 'مين أنا؟',
    text: 'كل مرة بنجرب لعبة جديدة مع الرفقة عبر كرت ونرد. فعلاً اللمة صارت أحلى وأحلى!',
  },
]

export default function Home() {
  const [activeStep, setActiveStep] = useState(2)
  const [cart, setCart] = useState<{ item: GameItem; type: 'rent' | 'buy' }[]>([])

  const handleRent = (item: GameItem) => setCart((c) => [...c, { item, type: 'rent' }])
  const handleBuy  = (item: GameItem) => setCart((c) => [...c, { item, type: 'buy' }])

  return (
    <main>
      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="hero-section" id="home">

        {/* ── ديكور اليسار ── */}

        {/* كرت ديناري أبيض */}
        <img
          src={imgCard}
          className="d dh-cl1"
          alt=""
          aria-hidden="true"
        />

        {/* نرد أزرق */}
        <img
          src={imgDiceBlue}
          className="d dh-dl1"
          alt=""
          aria-hidden="true"
        />

        {/* كرت بستوني */}
        <img
          src={imgCardPurple}
          className="d dh-cl2"
          alt=""
          aria-hidden="true"
        />

        {/* نرد أخضر */}
        <img
          src={imgDiceGreenDark}
          className="d dh-dl2"
          alt=""
          aria-hidden="true"
        />

        {/* كرت هارتس */}
        <img
          src={imgCard}
          className="d dh-cl3"
          alt=""
          aria-hidden="true"
        />

        {/* نرد برتقالي */}
        <img
          src={imgDiceBrown}
          className="d dh-dl3"
          alt=""
          aria-hidden="true"
        />

        {/* ── ديكور اليمين ── */}

        {/* كرت ديناري أحمر */}
        <img
          src={imgCard}
          className="d dh-cr"
          alt=""
          aria-hidden="true"
        />

        {/* نرد برتقالي يمين */}
        <img
          src={imgDiceBrown}
          className="d dh-dr"
          alt=""
          aria-hidden="true"
        />

        {/* صندوق الألعاب */}
        <img
          src={heroBox}
          className="d dh-box"
          alt=""
          aria-hidden="true"
        />

        {/* ── محتوى HERO ── */}
        <div className="hero-copy">
          <h1>بتبدأ من هون!</h1>

          <p>
            لمّة أصحاب، تحدّي عائلي، أو سهرة ما بتنتسى ...
            <br />
            اختار لعبتك و خلي الباقي علينا !
            <br />
            استمتع بتجربة اللعبة لفترة، أو امتلكها لتكون جزء من كل لَمّة.
          </p>

          <div className="hero-actions">
            <a className="primary-btn" href="#games">
              اطلب والعب
              <Dice5 size={15} />
            </a>

            <a className="ghost-btn" href="#about">
              محتار؟
              <ArrowLeft size={14} />
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <b>+45 لعبة</b>
              <span>متنوعة لكل الأعمار</span>
            </div>

            <i />

            <div>
              <b>حتى قبل الشراء</b>
              <span>جرّب الألعاب المختارة</span>
            </div>

            <i />

            <div>
              <b>توصيل أو استلام</b>
              <span>مرونة كاملة إلك</span>
            </div>
          </div>
        </div>

        {/* صورة العيلة الرئيسية */}
        <img
          src={heroImg}
          className="hero-main-img"
          alt="عيلة وأصحاب حوالين طاولة ألعاب"
        />
      </section>

      {/* ══════════════════════ REASONS ══════════════════════ */}
      <section className="section reasons" id="about">

        {/* نرد أخضر يسار */}
        <img
          src={imgDiceGreenDark}
          className="d dr-dl"
          alt=""
          aria-hidden="true"
        />

        {/* كرت بستوني يسار */}
        <img
          src={imgCardPurple}
          className="d dr-cl"
          alt=""
          aria-hidden="true"
        />

        {/* كرت ديناري يمين */}
        <img
          src={imgCard}
          className="d dr-cr"
          alt=""
          aria-hidden="true"
        />

        {/* نرد برتقالي يمين */}
        <img
          src={imgDiceBrown}
          className="d dr-dr"
          alt=""
          aria-hidden="true"
        />

        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">اللعبة اللي بتجمعكم!</span>
            <h2>مين قال اللعب إلو وقت محدد؟</h2>
            <p>
              وين ما كنت ومع مين ما كنت، عنا اللعبة اللي بتحوّل أي قعدة لذكرى حلوة.
            </p>
          </div>

          <div className="reason-grid">
            {reasons.map((item) => (
              <article className="reason-card" key={item.title}>
                <span className={`reason-icon ${item.tone}`}>
                  {item.icon}
                </span>

                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ TYPES ══════════════════════ */}
      <section className="section types-section">

        {/* نرد أخضر 3D يسار */}
        <img
          src={imgDiceGreen3D}
          className="d dt-dl"
          alt=""
          aria-hidden="true"
        />

        {/* نرد برتقالي يمين */}
        <img
          src={imgDiceBrown}
          className="d dt-dr"
          alt=""
          aria-hidden="true"
        />

        {/* ورق UNO يمين أسفل */}
        <img
          src={imgUno1}
          className="d dt-br"
          alt=""
          aria-hidden="true"
        />

        {/* ورق شطي يسار أسفل */}
        <img
          src={imgUno2}
          className="d dt-bl"
          alt=""
          aria-hidden="true"
        />

        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">اختر مود السهرة</span>
            <h2>شو جوّك اليوم؟</h2>
            <p>
              اختار الفئة اللي بتشبه مزاج قعدتكم وبلّش المغامرة فوراً.
            </p>
          </div>

          <TypesCarousel items={types} autoplayDelay={3600} />
        </div>
      </section>

      {/* ══════════════════════ GAMES ══════════════════════ */}
      <section className="section games-section" id="games">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">ألعاب بدك تجربها</span>
            <h2>ألعاب رح تحب تجربها!</h2>
            <p>
              اخترنا إلك شوية ألعاب بتستاهل تكون جزء من لَمّتك.
            </p>
          </div>

          <GamesCarousel items={games} autoplayDelay={4000} onRent={handleRent} onBuy={handleBuy} />
        </div>
      </section>

      {/* ══════════════════════ PLACES ══════════════════════ */}
      <section className="section places-section" id="places">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">وين بتلاقي ألعابنا؟</span>
            <h2>مقاهي شركائنا... اللعب عند أصوله!</h2>
            <p>
              حابب تجرب ألعابنا مع فنجان قهوة ولمة حلوة؟
              هدول المقاهي عندهم تشكيلة من ألعاب كرت ونرد جاهزة إلك!
            </p>
          </div>

          <div className="place-grid">
            {places.map((place) => (
              <article className="place-card" key={place}>
                <div className={`place-photo cafe-${place}`}>
                  <span className="cafe-scene">
                    <i />
                    <i />
                    <i />
                    <b>COFFEE</b>
                  </span>
                </div>

                <div className="place-info">
                  <h3>مقهى نَفَس وقهوة - الشعلان</h3>

                  <p>
                    زاوية دافئة بتلاقي فيها المكان المخصص لعشاق ألعاب الطاولة
                    والقهوة المختصة مع طاولات واسعة للّعب الجماعي.
                  </p>

                  <div className="place-bottom">
                    <span className="place-hours">
                      <Clock3 size={12} />
                      يومياً من 11:00 صباحاً حتى 12:30 منتصف الليل
                    </span>

                    <span className="place-count">
                      <ShoppingBag size={12} />
                      5 ألعاب متوفرة
                    </span>

                    <button className="primary-btn">
                      اكتشف ألعاب المكان
                      <ArrowLeft size={12} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ ASSISTANT ══════════════════════ */}
      <section className="container assistant-banner">

        {/* نرد أزرق/سماوي صغير */}
        <img
          src={imgDiceSmBlue}
          className="d d--a-dice1"
          alt=""
          aria-hidden="true"
        />

        {/* نرد بنفسجي صغير */}
        <img
          src={imgDiceSmPurple}
          className="d d--a-dice2"
          alt=""
          aria-hidden="true"
        />

        <div className="assistant-icon">
          <Bot size={39} />
          <small>رفيق اللعبة</small>
          <small>5 أسئلة بس!</small>
        </div>

        <div className="assistant-copy">
          <span className="eyebrow">
            اختيار تفاعلي سريع
            <Sparkles size={11} />
          </span>

          <h2>
            مو عارف شو اللعبة المناسبة؟ رفيق اللعبة بيساعدك!
          </h2>

          <p>
            جاوب على كم سؤال صغير ومنلاقي اللعبة اللي بتناسب جوّك
            وعدد اللاعبين والوقت المتاح عندكم.
          </p>

          <button
            className="primary-btn"
            onClick={() =>
              document.getElementById('games')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
          >
            خلينا نختار لعبتك
            <ArrowLeft size={13} />
          </button>
        </div>
      </section>

      {/* ══════════════════════ STEPS ══════════════════════ */}
      <section className="section steps-section">
        <div className="container">
          <div className="section-heading">
            <h2>اللعب أسهل مما بتتخيل!</h2>
            <p>
              اضغط على أي خطوة لتشوف كيف بتمشي رحلتك مع كرت ونرد.
            </p>
          </div>

          <div className="steps-progress">
            <div className="steps-progress-fill" />

            <span
              className="steps-marker"
              style={{ right: `${8 + activeStep * 28}%` }}
            >
              ⚄
            </span>
          </div>

          <div className="steps-grid">
            {steps.map((step, i) => (
              <button
                className={`step-card ${activeStep === i ? 'active' : ''}`}
                key={`${step.title}-${i}`}
                onClick={() => setActiveStep(i)}
              >
                <b>{step.n}</b>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ REVIEWS ══════════════════════ */}
      <section className="section reviews-section">
        <div className="container">
          <div className="section-heading">
            <h2>اللعب أحلى لما تشاركنا تجاربكم!</h2>
            <p>
              آراء نموذجية من مجتمع اللاعبين في كرت ونرد (محتوى تجريبي للعرض).
            </p>
          </div>

          <TestimonialsCarousel
            items={testimonials}
            autoplayDelay={3800}
          />
        </div>
      </section>

      {/* ══════════════════════ FINAL CTA ══════════════════════ */}
      <section className="final-cta">
        <div className="container">
          <h2>جاهز تخلي اللمة أحلى؟</h2>

          <p>
            مئات اللحظات الحلوة والضحك بانتظارك.
            اختار لعبتك، خلّي السهرة غير!
          </p>

          <a href="#games" className="primary-btn">
            <Dice5 size={15} />
            يلا نلعب!
          </a>
        </div>
      </section>
    </main>
  )
}
