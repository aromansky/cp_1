import { useEffect, useState } from 'react'
import { fetchMovieDetails } from '../services/cinemeta'

function MovieModal({ movie, genres, isFavorite, onToggleFavorite, onClose }) {
  const [details, setDetails] = useState(movie)
  const [detailsLoading, setDetailsLoading] = useState(!movie.detailsLoaded)
  const [detailsError, setDetailsError] = useState('')

  useEffect(() => {
    if (movie.detailsLoaded) return undefined

    const controller = new AbortController()
    fetchMovieDetails(movie.id, controller.signal)
      .then(setDetails)
      .catch((error) => {
        if (error.name !== 'AbortError') setDetailsError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailsLoading(false)
      })

    return () => controller.abort()
  }, [movie.detailsLoaded, movie.id])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [onClose])

  const poster = details.poster

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="movie-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть окно">×</button>
        <div className="modal-content">
          <div className="modal-poster-wrap">
            {poster ? <img className="modal-poster" src={poster} alt={`Постер фильма «${movie.title}»`} /> : <div className="modal-poster-fallback">ПОСТЕР<br />ОТСУТСТВУЕТ</div>}
          </div>
          <div className="modal-details">
            <span className="section-kicker">ВЫБОР СЕГОДНЯ</span>
            <h2 id="modal-title">{details.title}</h2>
            <div className="modal-meta">
              <span>{details.release_date?.slice(0, 4) || 'Год неизвестен'}</span>
              <span className="modal-rating">★ {details.vote_average ? details.vote_average.toFixed(1) : '—'} <small>/ 10 IMDb</small></span>
              {details.runtime && <span>{details.runtime}</span>}
              {details.country && <span>{details.country}</span>}
            </div>
            {detailsLoading && <p className="detail-loading">Загружаем дополнительные данные…</p>}
            {detailsError && <p className="detail-error" role="alert">Подробные данные не загрузились: {detailsError}</p>}
            <p className="modal-overview">{details.overview || 'Описание для этого фильма пока не добавлено.'}</p>
            {details.genre_ids?.length > 0 && <div className="modal-genres">{details.genre_ids.slice(0, 4).map((id) => <span key={id}>{genres.find((genre) => genre.id === id)?.name || id}</span>)}</div>}
            {details.director?.length > 0 && <p className="modal-credit"><strong>Режиссёр</strong> {details.director.join(', ')}</p>}
            {details.cast?.length > 0 && <p className="modal-credit"><strong>В ролях</strong> {details.cast.slice(0, 5).join(', ')}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className={`modal-favorite ${isFavorite ? 'is-favorite' : ''}`}
                onClick={() => onToggleFavorite(details)}
                aria-pressed={isFavorite}
              >
                <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
                {isFavorite ? 'В избранном' : 'В избранное'}
              </button>
              <a className="external-link" href={`https://www.imdb.com/title/${encodeURIComponent(details.id)}/`} target="_blank" rel="noreferrer">
                Открыть на IMDb <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default MovieModal
