import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const movie = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong>{movie.title}</strong>
      <span>{movie.release_date?.slice(0, 4) || 'Год неизвестен'} <i>·</i> ★ {movie.vote_average.toFixed(1)}</span>
    </div>
  )
}

function MovieChart({ movies, loading, onSelect }) {
  const data = movies
    .filter((movie) => movie.vote_average > 0 && /^\d{4}/.test(movie.release_date || ''))
    .map((movie) => ({
      ...movie,
      year: Number(movie.release_date.slice(0, 4)),
    }))

  return (
    <div className="chart-card">
      {loading ? (
        <div className="chart-placeholder"><span className="chart-loader" />Обновляем карту кино…</div>
      ) : data.length < 2 ? (
        <div className="chart-placeholder">
          <span className="chart-placeholder-icon" aria-hidden="true">◌</span>
          <strong>Недостаточно данных для карты</strong>
          <span>Выберите больше фильмов или измените фильтры</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 24, right: 24, bottom: 12, left: 0 }}>
            <CartesianGrid stroke="#383838" strokeDasharray="3 7" vertical={false} />
            <XAxis
              type="number"
              dataKey="year"
              name="Год"
              domain={['dataMin - 2', 'dataMax + 2']}
              tick={{ fill: '#85808f', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#4a4a4a' }}
              tickCount={7}
              allowDecimals={false}
              label={{ value: 'ГОД ВЫХОДА', position: 'insideBottom', offset: -4, fill: '#77717f', fontSize: 9, letterSpacing: 1.5 }}
            />
            <YAxis
              type="number"
              dataKey="vote_average"
              name="Рейтинг"
              domain={[0, 10]}
              tick={{ fill: '#85808f', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickCount={6}
              width={34}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#777', strokeDasharray: '4 4' }} />
            <Scatter
              data={data}
              fill="#bdbdbd"
              onClick={(point) => onSelect(point)}
              className="movie-scatter"
            />
          </ScatterChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default MovieChart
