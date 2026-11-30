# Movie Explorer

Movie Explorer — одностраничный каталог, который помогает найти фильм по названию, жанру, году и рейтингу. Результаты показывает интерактивная диаграмма по году выхода и оценке IMDb.

## Запуск локально

Требуются Node.js 20.19+ (или 22.12+) и npm.

```bash
npm install
npm run dev
```

Откройте адрес Vite, который появится в терминале. Cinemeta API работает без API-ключа.

## Production-сборка

Соберите проект:

```bash
npm run build
```

Готовые файлы появятся в папке `dist/`. Проверить production-сборку локально можно командой:

```bash
npm run preview
```

Перед публикацией также можно запустить проверку кода:

```bash
npm run lint
```

## Публикация на GitHub Pages

В репозитории настроен workflow `.github/workflows/deploy.yml`.

1. Создайте GitHub-репозиторий и отправьте в него проект.
2. В **Settings → Pages** выберите **GitHub Actions** в качестве источника публикации.
3. Отправьте изменения в ветку `main`. После выполнения workflow сайт будет доступен по адресу `https://<ваш-аккаунт>.github.io/<имя-репозитория>/`.

Vite автоматически устанавливает `base` по имени GitHub-репозитория в GitHub Actions и использует `/` при локальной разработке.

## Cinemeta API

- `/manifest.json` — жанры каталога.
- `/catalog/movie/top.json` — популярные фильмы; для следующих страниц добавляется `?skip=50`, `?skip=100` и так далее.
- `/catalog/movie/top/search=<запрос>.json` — поиск; подробности загружаются через `/meta/movie/<imdb-id>.json`.
- `/catalog/movie/year/genre=<год>.json` — фильмы выбранного года.
- `/catalog/movie/imdbRating.json` — каталог, отсортированный по рейтингу IMDb.
