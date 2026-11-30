function MovieCard({ movie, onSelect, index }) {
  const year = movie.release_date?.slice(0, 4) || 'Год неизвестен'
  const poster = movie.poster

  return (
    <button
      type="button"
      className="movie-card"
      onClick={() => onSelect(movie)}
      style={{ '--card-index': index }}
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
  )
}

export default MovieCard
