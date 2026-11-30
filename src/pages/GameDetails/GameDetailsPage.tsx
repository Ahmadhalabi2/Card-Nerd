import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import GameDetails, {
  type GameDetailsData,
  type GameReview,
  type RelatedGame,
  type ReviewDraft,
} from './GameDetails'
import { games, type Game } from '../../data/games'
import gameImage from '../../assets/images/Container (15).svg'

// TODO: كل هذا يجي من الـ API لاحقاً (وصف، محتويات، صور، روابط...)
const DESCRIPTION = 'لعبة ممتعة مليانة حماس وتحديات، بتجمع الأصحاب والعيلة بأجواء حلوة.'

const toDetails = (g: Game): GameDetailsData => ({
  id: String(g.id),
  title: g.title,
  category: g.category,
  rating: Number(g.rating),
  description: DESCRIPTION,
  players: `2-${g.players} لاعبين`,
  duration: `${g.minutes} دقيقة`,
  difficulty: g.difficulty,
  age: `+${g.age} سنة`,
  contents: [],                       // فاضية = القسم بيختفي
  buyPrice: g.buy,
  rentPricePerDay: g.rent,
  rentMaxDays: 7,
  deliveryNote: 'التوصيل متاح مباشرة لباب منزلك في جميع المناطق.',
  available: true,
  images: [{ src: gameImage, alt: g.title }],
})

const toRelated = (g: Game): RelatedGame => ({
  id: String(g.id),
  title: g.title,
  category: g.category,
  description: DESCRIPTION,
  image: gameImage,
  rating: Number(g.rating),
  players: `2-${g.players} لاعبين`,
  duration: `${g.minutes} دقيقة`,
  buyPrice: g.buy,
  rentPricePerDay: g.rent,
  available: true,
})

export default function GameDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const game = useMemo(() => games.find((g) => String(g.id) === id), [id])
  const related = useMemo(
    () =>
      game
        ? games.filter((g) => g.category === game.category && g.id !== game.id).slice(0, 4).map(toRelated)
        : [],
    [game],
  )

  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const [cart, setCart] = useState<string[]>([])
  const [reviewsByGame, setReviewsByGame] = useState<Record<string, GameReview[]>>({})

  // لما ننتقل بين لعبة وتانية (من الاقتراحات) نرجع لأعلى الصفحة
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [id])

  if (!game) {
    return (
      <main className="gd-page">
        <div className="gd-wrap">
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 400 }}>ما لقينا هاي اللعبة</h1>
          <p className="gd-empty">يمكن انحذفت أو الرابط غلط.</p>
          <Link className="gd-back" to="/games">العودة إلى الألعاب</Link>
        </div>
      </main>
    )
  }

  const toggleFavorite = (gid: string) =>
    setFavoriteIds((cur) => (cur.includes(gid) ? cur.filter((x) => x !== gid) : [...cur, gid]))

  const addToCart = (gid: string) => setCart((cur) => [...cur, gid])

  const addReview = (draft: ReviewDraft) =>
    setReviewsByGame((prev) => ({
      ...prev,
      [id]: [
        {
          id: crypto.randomUUID(),
          author: draft.author,
          rating: draft.rating,
          text: draft.text,
          date: new Date().toISOString().slice(0, 10),
        },
        ...(prev[id] ?? []),
      ],
    }))

  return (
    <GameDetails
      game={toDetails(game)}
      reviews={reviewsByGame[id] ?? []}
      related={related}
      favoriteIds={favoriteIds}
      cartCount={cart.length}
      onBack={() => navigate('/games')}
      onBrowseAll={() => navigate('/games')}
      onOpenGame={(gid) => navigate(`/games/${gid}`)}
      onToggleFavorite={toggleFavorite}
      onBuy={addToCart}
      onRent={addToCart}
      onSubmitReview={addReview}
    />
  )
}