import MovieCard from './MovieCard'

function MovieGrid({ movies, loading, error, onSelect, onRetry, favoriteIds, onToggleFavorite, emptyFavorites }) {
  if (loading) {
    return <div className="movie-grid" aria-label="Загрузка фильмов">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-card" key={index} />)}</div>
  }

  if (error) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">!</span>
        <h3>Не удалось загрузить фильмы</h3>
        <p>{error}</p>
        <button type="button" className="retry-button" onClick={onRetry}>Попробовать ещё раз</button>
      </div>
    )
  }

  if (movies.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">{emptyFavorites ? '☆' : '⌕'}</span>
        <h3>{emptyFavorites ? 'В избранном пока пусто' : 'Пока ничего не найдено'}</h3>
        <p>{emptyFavorites ? 'Нажмите на звёздочку на карточке фильма, чтобы добавить его в подборку.' : 'Попробуйте изменить запрос или ослабить фильтры.'}</p>
      </div>
    )
  }

  return (
    <div className="movie-grid">
      {movies.map((movie, index) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onSelect={onSelect}
          index={index}
          isFavorite={favoriteIds?.has(movie.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )
}

export default MovieGrid
