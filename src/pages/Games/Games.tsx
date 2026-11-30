import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Users,
  Clock3,
  Star,
  ShoppingCart,
} from 'lucide-react'

import './Games.css'
import gameImage from '../../assets/images/Container (15).svg'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import { games } from '../../data/games'

type CartItem = { id: number; type: 'rent' | 'buy'; title: string }

const categories = [
  { label: 'الفئة', value: 'الكل' },
  { label: 'ألغاز', value: 'ألغاز' },
  { label: 'أطفال', value: 'أطفال' },
  { label: 'استراتيجية', value: 'استراتيجية' },
  { label: 'حفلات ولمّات', value: 'حفلات ولمّات' },
]

const playerOptions = [
  { label: 'عدد اللاعبين', value: 'عدد اللاعبين' },
  { label: '2-4 لاعبين', value: '2-4 لاعبين' },
  { label: '5-8 لاعبين', value: '5-8 لاعبين' },
  { label: '9 لاعبين أو أكثر', value: '9 لاعبين أو أكثر' },
]

const timeOptions = [
  { label: 'مدة اللعب', value: 'مدة اللعب' },
  { label: 'أقل من 30 دقيقة', value: 'أقل من 30 دقيقة' },
  { label: '30-60 دقيقة', value: '30-60 دقيقة' },
  { label: 'أكثر من 60 دقيقة', value: 'أكثر من 60 دقيقة' },
]

const ageOptions = [
  { label: 'العمر المناسب', value: 'العمر' },
  { label: 'ألعاب أطفال (أقل من 8)', value: 'أقل من 8 سنوات' },
  { label: 'ألعاب يافعين (8-11)', value: '8-11 سنة' },
  { label: 'ألعاب الكبار (12 وأكثر)', value: '12 سنة أو أكثر' },
]

const difficultyOptions = [
  { label: 'الصعوبة', value: 'الصعوبة' },
  { label: 'سهل', value: 'سهل' },
  { label: 'متوسط', value: 'متوسط' },
  { label: 'صعب', value: 'صعب' },
]

export default function Games() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('الكل')
  const [players, setPlayers] = useState('عدد اللاعبين')
  const [time, setTime] = useState('مدة اللعب')
  const [age, setAge] = useState('العمر')
  const [difficulty, setDifficulty] = useState('الصعوبة')
  const [favorites, setFavorites] = useState<number[]>([])
  const [cart, setCart] = useState<CartItem[]>([])

  const cartCount = cart.length

  const addToCart = (id: number, type: 'rent' | 'buy') => {
    const game = games.find((g) => g.id === id)
    if (!game) return
    setCart((cur) => [...cur, { id, type, title: game.title }])
  }

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const term = search.trim()

      const matchesSearch =
        game.title.includes(term) ||
        game.category.includes(term)

      const matchesCategory =
        category === 'الكل' || game.category === category

      const matchesPlayers =
        players === 'عدد اللاعبين' ||
        (players === '2-4 لاعبين' &&
          game.players >= 2 &&
          game.players <= 4) ||
        (players === '5-8 لاعبين' &&
          game.players >= 5 &&
          game.players <= 8) ||
        (players === '9 لاعبين أو أكثر' &&
          game.players >= 9)

      const matchesTime =
        time === 'مدة اللعب' ||
        (time === 'أقل من 30 دقيقة' &&
          game.minutes < 30) ||
        (time === '30-60 دقيقة' &&
          game.minutes >= 30 &&
          game.minutes <= 60) ||
        (time === 'أكثر من 60 دقيقة' &&
          game.minutes > 60)

      const matchesAge =
        age === 'العمر' ||
        (age === 'أقل من 8 سنوات' && game.age < 8) ||
        (age === '8-11 سنة' &&
          game.age >= 8 &&
          game.age <= 11) ||
        (age === '12 سنة أو أكثر' && game.age >= 12)

      const matchesDifficulty =
        difficulty === 'الصعوبة' ||
        game.difficulty === difficulty

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPlayers &&
        matchesTime &&
        matchesAge &&
        matchesDifficulty
      )
    })
  }, [search, category, players, time, age, difficulty])

  const resetFilters = () => {
    setSearch('')
    setCategory('الكل')
    setPlayers('عدد اللاعبين')
    setTime('مدة اللعب')
    setAge('العمر')
    setDifficulty('الصعوبة')
  }

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )
  }

  return (
    <main className="games-page" dir="rtl">
      <div className="games-container">

        {/* عنوان الصفحة */}
        <header className="games-heading">
          <div className="games-heading-actions">
            <button
              className="games-icon-button"
              aria-label="المفضلة"
            >
              <Heart size={17} />
              {favorites.length > 0 && (
                <span className="games-badge">{favorites.length}</span>
              )}
            </button>

            <button
              className="games-icon-button"
              aria-label="سلة التسوق"
            >
              <ShoppingBag size={17} />
              {cartCount > 0 && (
                <span className="games-badge">{cartCount}</span>
              )}
            </button>
          </div>

          <div>
            <span className="games-eyebrow">
              مكتبة كرت ونرد
            </span>

            <h1>كل الألعاب بمكان واحد!</h1>

            <p>
              دور، اكتشف، واختار اللعبة اللي على جوّك.
            </p>
          </div>
        </header>

        {/* البحث والفلاتر */}
        <section
          className="games-filter-panel"
          aria-label="البحث وتصفية الألعاب"
        >
          <label className="games-search">
            <Search size={16} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم اللعبة، الفئة، أو كلمة مفتاحية..."
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="مسح البحث"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <div className="games-filter-row">

            <CustomSelect
              placeholder="الفئة"
              value={category}
              onChange={setCategory}
              options={categories}
            />

            <CustomSelect
              placeholder="عدد اللاعبين"
              value={players}
              onChange={setPlayers}
              options={playerOptions}
            />

            <CustomSelect
              placeholder="مدة اللعب"
              value={time}
              onChange={setTime}
              options={timeOptions}
            />

            <CustomSelect
              placeholder="العمر"
              value={age}
              onChange={setAge}
              options={ageOptions}
            />

            <CustomSelect
              placeholder="الصعوبة"
              value={difficulty}
              onChange={setDifficulty}
              options={difficultyOptions}
            />

          </div>
        </section>

        {/* عدد النتائج */}
        <div className="games-results-bar">
          <div className="games-results-count">
            <SlidersHorizontal size={14} />

            عرض <b>{filteredGames.length}</b> من أصل{' '}
            <b>{games.length}</b> لعبة
          </div>

          <button
            className="games-reset"
            onClick={resetFilters}
          >
            مسح الفلاتر <X size={12} />
          </button>
        </div>

        {category !== 'الكل' && (
          <div className="games-active-filter">
            الفئة: {category}

            <button
              onClick={() => setCategory('الكل')}
              aria-label="إزالة فلتر الفئة"
            >
              <X size={12} />
            </button>
          </div>
        )}

        {/* بطاقات الألعاب */}
        {filteredGames.length > 0 ? (
          <section
            className="games-grid"
            aria-label="قائمة الألعاب"
          >
            {filteredGames.map((game) => (
              <article
                className="game-product-card"
                key={game.id}
              >
                <div className="game-product-image">
                  <img
                    src={gameImage}
                    alt={game.title}
                  />

                  <span className="game-product-tag">
                    {game.tag}
                  </span>

                  <button
                    className={`game-favorite ${
                      favorites.includes(game.id)
                        ? 'is-favorite'
                        : ''
                    }`}
                    onClick={() => toggleFavorite(game.id)}
                    aria-label={`إضافة ${game.title} للمفضلة`}
                    aria-pressed={favorites.includes(game.id)}
                  >
                    <Heart
                      size={14}
                      fill={
                        favorites.includes(game.id)
                          ? 'currentColor'
                          : 'none'
                      }
                    />
                  </button>

                  <span className="game-rating">
                    <Star size={11} fill="currentColor" />
                    {game.rating}
                  </span>
                </div>

                <div className="game-product-content">
                  <span className="game-product-category">
                    {game.category}
                  </span>

                  <h2>
                    <Link
                      to={`/games/${game.id}`}
                      className="game-product-link"
                    >
                      {game.title}
                    </Link>
                  </h2>

                  <p className="game-product-description">
                    لعبة ممتعة مليانة حماس وتحديات،
                    بتجمع الأصحاب والعيلة بأجواء حلوة.
                  </p>

                  <div className="game-product-meta">
                    <span>
                      <Users size={12} />
                      2-{game.players} لاعبين
                    </span>

                    <span>
                      <Clock3 size={12} />
                      {game.minutes} دقيقة
                    </span>
                  </div>

                  <div className="game-product-prices">
                    <div>
                      <small>استئجار يوم</small>
                      <b className="rent-price">
                        {game.rent} ل.س
                      </b>
                    </div>

                    <div>
                      <small>شراء</small>
                      <b>
                        {game.buy.toLocaleString('en-US')} ل.س
                      </b>
                    </div>
                  </div>

                  <div className="game-product-actions">
                    <button
                      className="game-rent-button"
                      onClick={() => addToCart(game.id, 'rent')}
                    >
                      <ShoppingBag size={13} />
                      استئجار
                    </button>

                    <button
                      className="game-buy-button"
                      onClick={() => addToCart(game.id, 'buy')}
                    >
                      <ShoppingCart size={13} />
                      اشتري
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="games-empty">
            <Search size={25} />

            <h2>ما لقينا ألعاب بهالمواصفات</h2>

            <p>
              جرّب تغيّر كلمات البحث أو امسح الفلاتر.
            </p>

            <button onClick={resetFilters}>
              عرض كل الألعاب
            </button>
          </div>
        )}
      </div>
    </main>
  )
}