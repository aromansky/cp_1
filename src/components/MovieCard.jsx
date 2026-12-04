function MovieCard({ movie, onSelect, index, isFavorite, onToggleFavorite }) {
  const year = movie.release_date?.slice(0, 4) || 'Год неизвестен'
  const poster = movie.poster

  return (
    <article className="movie-card" style={{ '--card-index': index }}>
      <button
        type="button"
        className="movie-card-main"
        onClick={() => onSelect(movie)}
        aria-label={`Подробнее о фильме «${movie.title}»`}
      >
      <span className="poster-wrap">
        {poster
          ? <img className="poster-image" src={poster} alt={`Постер фильма «${movie.title}»`} loading="lazy" />
          : <span className="poster-placeholder"><span aria-hidden="true">✦</span><small>ПОСТЕР<br />СКОРО</small></span>}
        <span className="poster-rating"><span aria-hidden="true">★</span> {movie.vote_average ? movie.vote_average.toFixed(1) : '—'}</span>
        <span className="poster-open">СМОТРЕТЬ ДЕТАЛИ <span aria-hidden="true">↗</span></span>
      </span>
      <span className="movie-card-info">
        <span className="movie-year">{year}</span>
        <span className="movie-title">{movie.title}</span>
        <span className="movie-overview">{movie.overview || 'Описание для этого фильма пока не добавлено.'}</span>
      </span>
      </button>
      <button
        type="button"
        className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
        onClick={() => onToggleFavorite(movie)}
        aria-label={isFavorite ? `Удалить «${movie.title}» из избранного` : `Добавить «${movie.title}» в избранное`}
        aria-pressed={isFavorite}
        title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
      >
        <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
      </button>
    </article>
  )
}

export default MovieCard
