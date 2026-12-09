import { ArrowLeft, ArrowUpRight, MessageCircle, Star } from 'lucide-react'
import { useState } from 'react'
import { getReviews, type Review } from './reviews'

const siteBasePath = import.meta.env.BASE_URL

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'S'
}

function relativeDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(date)
}

export default function ReviewsPage() {
  const [reviews] = useState<Review[]>(() => getReviews().sort((a, b) => b.createdAt.localeCompare(a.createdAt)))

  const count = reviews.length
  const average = count ? (reviews.reduce((sum, review) => sum + review.rating, 0) / count).toFixed(1) : '—'
  const positive = count ? Math.round((reviews.filter((review) => review.rating >= 4).length / count) * 100) : 0
  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => reviews.filter((review) => review.rating === rating).length)
  const maxRatingCount = Math.max(...ratingCounts, 1)

  return (
    <main className="reviews-page">
      <section className="reviews-hero section-shell">
        <a className="back-link" href={siteBasePath}><ArrowLeft size={15} /> Back to SOFTdev</a>
        <p className="eyebrow"><span className="status-dot" /> NOTES FROM THIS DEVICE</p>
        <h1>A little feedback<br />goes a <span>long way.</span></h1>
        <p className="reviews-subtitle">A small collection of visitor ratings and notes. For privacy, names are abbreviated and contact details are never shown.</p>
        <div className="reviews-scope"><MessageCircle size={15} /> Feedback is stored in this browser only—it is not shared or verified.</div>
      </section>

      <section className="section-shell review-dashboard" aria-label="Feedback summary">
        <div className="review-score">
          <span className="eyebrow">OVERALL RATING</span>
          <div className="score-number">{average}<span>/ 5</span></div>
          <div className="score-stars" aria-label={`${average} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star size={15} key={index} fill={index < Math.round(Number(average) || 0) ? 'currentColor' : 'none'} />)}</div>
          <span className="score-count">{count} {count === 1 ? 'rating' : 'ratings'} on this device</span>
        </div>
        <div className="rating-breakdown">
          <span className="eyebrow">RATING BREAKDOWN</span>
          {ratingCounts.map((total, index) => {
            const rating = 5 - index
            return <div className="rating-row" key={rating}><span>{rating} <Star size={12} fill="currentColor" /></span><div className="rating-track"><i style={{ width: `${(total / maxRatingCount) * 100}%` }} /></div><b>{total}</b></div>
          })}
        </div>
        <div className="sentiment-card"><span className="eyebrow">THE GENERAL FEELING</span><strong>{positive}%</strong><p>of ratings are 4 stars or above</p><div className="sentiment-bar"><i style={{ width: `${positive}%` }} /></div><span className="sentiment-note">Based on feedback saved in this browser.</span></div>
      </section>

      <section className="section-shell review-list-section">
        <div className="review-list-heading"><div><p className="eyebrow">THE KIND WORDS & THE USEFUL ONES</p><h2>Visitor feedback<span>.</span></h2></div><a className="text-link" href={`${siteBasePath}#contact`}>Leave a note <ArrowUpRight size={15} /></a></div>
        {reviews.length ? <div className="review-list">{reviews.map((review, index) => <article className="review-card" key={`${review.createdAt}-${index}`}>
          <div className="review-person"><span className="review-avatar">{initials(review.name)}</span><div><strong>{initials(review.name)}</strong><span>Visitor · {relativeDate(review.createdAt)}</span></div></div>
          <div className="review-card-rating"><span>{Array.from({ length: review.rating }, (_, star) => <Star size={13} fill="currentColor" key={star} />)}</span><b>{review.rating}.0</b></div>
          {review.message && <p className="review-message">“{review.message}”</p>}
          <span className="review-private"><span /> Personal and company details are kept private</span>
        </article>)}</div> : <div className="empty-reviews"><span className="empty-icon"><MessageCircle size={22} /></span><h3>No feedback just yet.</h3><p>Ratings are saved locally, so this page will fill in as visitors leave feedback on this device.</p><a className="button button-dark" href={`${siteBasePath}#contact`}>Be the first to share <ArrowUpRight size={15} /></a></div>}
      </section>
      <section className="section-shell reviews-note"><span className="note-star">✳</span><p>These are unverified, locally stored ratings—not public testimonials. Want to tell us what you think? <a href={`${siteBasePath}#contact`}>We’d love to hear it.</a></p></section>
    </main>
  )
}
