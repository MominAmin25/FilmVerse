require('dotenv').config();
const ejs = require('ejs');
const path = require('node:path');
const express = require('express');
const morgan = require('morgan');

const formsRouter = require('./routes/forms');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

const renderPage = async (res, template, data = {}) => {
  const body = await ejs.renderFile(path.join(__dirname, 'views', template), data);
  res.render('layout', { title: data.title || 'FilmVerse', body });
};

// Public: Home
app.get('/', async (req, res, next) => {
  try {
    const [nowShowing] = await pool.query(
      `
        SELECT * from directors;
      `
    );

    await renderPage(res, 'pages/home.ejs', {
      title: 'FilmVerse – Home',
      nowShowing
    });
  } catch (err) {
    next(err);
  }
});

// Public: Movies catalog with search
app.get('/movies', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = await pool.query(
      `
        SELECT
          m.movie_id AS movieid,
          m.title,
          m.release_year AS releaseyear,
          m.language,
          m.rating,
          GROUP_CONCAT(DISTINCT g.name ORDER BY g.name SEPARATOR ', ') AS genre_list
        FROM movies m
        LEFT JOIN movie_genres mg ON mg.movie_id = m.movie_id
        LEFT JOIN genres g ON g.genre_id = mg.genre_id
        WHERE (? = '' OR m.title LIKE ?)
        GROUP BY m.movie_id
        ORDER BY m.release_year DESC, m.title ASC
      `,
      [q, `%${q}%`]
    );

    const movies = rows.map((row) => ({
      ...row,
      genres: row.genre_list ? row.genre_list.split(', ') : []
    }));

    await renderPage(res, 'pages/movies-list.ejs', {
      title: 'FilmVerse – Movies',
      q,
      movies
    });
  } catch (err) {
    next(err);
  }
});

// Data-entry forms
app.use('/', formsRouter);

// Public: Movie detail
app.get('/movies/:id', async (req, res, next) => {
  try {
    const movieId = req.params.id;

    const [[movie]] = await pool.query(
      `
        SELECT
          m.movie_id AS movieid,
          m.title,
          m.description,
          m.language,
          m.rating,
          m.release_year AS releaseyear,
          m.duration_minutes AS durationminutes,
          CONCAT(d.first_name, ' ', d.last_name) AS director,
          GROUP_CONCAT(DISTINCT g.name ORDER BY g.name SEPARATOR ', ') AS genre_list
        FROM movies m
        JOIN directors d ON d.director_id = m.director_id
        LEFT JOIN movie_genres mg ON mg.movie_id = m.movie_id
        LEFT JOIN genres g ON g.genre_id = mg.genre_id
        WHERE m.movie_id = ?
        GROUP BY m.movie_id, d.director_id
      `,
      [movieId]
    );

    if (movie) {
      movie.genres = movie.genre_list ? movie.genre_list.split(', ') : [];
    }

    const [showtimes] = await pool.query(
      `
        SELECT
          s.showtime_id,
          DATE_FORMAT(s.show_date, '%Y-%m-%d') AS showdate,
          DATE_FORMAT(s.show_time, '%H:%i') AS showtime,
          s.price,
          s.format_type AS formattype,
          s.status,
          t.name AS theatername
        FROM showtimes s
        JOIN theaters t ON t.theater_id = s.theater_id
        WHERE s.movie_id = ?
        ORDER BY s.show_date, s.show_time
      `,
      [movieId]
    );

    const [reviews] = await pool.query(
      `
        SELECT
          r.review_id,
          r.rating,
          r.comment,
          DATE_FORMAT(r.review_date, '%Y-%m-%d') AS reviewdate,
          u.username
        FROM reviews r
        JOIN users u ON u.user_id = r.user_id
        WHERE r.movie_id = ?
        ORDER BY r.review_date DESC
      `,
      [movieId]
    );

    await renderPage(res, 'pages/movie-detail.ejs', {
      title: movie ? `FilmVerse – ${movie.title}` : 'FilmVerse – Movie',
      movie: movie || null,
      showtimes,
      reviews
    });
  } catch (err) {
    next(err);
  }
});

// Public: Showtimes board
app.get('/showtimes', async (req, res, next) => {
  try {
    const [showtimes] = await pool.query(
      `
        SELECT
          s.showtime_id,
          m.title,
          t.name AS theatername,
          DATE_FORMAT(s.show_date, '%Y-%m-%d') AS showdate,
          DATE_FORMAT(s.show_time, '%H:%i') AS showtime,
          s.price,
          s.format_type AS formattype,
          s.status
        FROM showtimes s
        JOIN movies m ON m.movie_id = s.movie_id
        JOIN theaters t ON t.theater_id = s.theater_id
        WHERE s.status <> 'Cancelled'
        ORDER BY s.show_date, s.show_time
      `
    );

    await renderPage(res, 'pages/showtimes.ejs', {
      title: 'FilmVerse – Showtimes',
      showtimes
    });
  } catch (err) {
    next(err);
  }
});

// Public: Reviews feed
app.get('/reviews', async (req, res, next) => {
  try {
    const [reviews] = await pool.query(
      `
        SELECT
          r.review_id,
          r.rating,
          r.comment,
          DATE_FORMAT(r.review_date, '%Y-%m-%d') AS reviewdate,
          u.username,
          m.title
        FROM reviews r
        JOIN users u ON u.user_id = r.user_id
        JOIN movies m ON m.movie_id = r.movie_id
        ORDER BY r.review_date DESC
        LIMIT 50
      `
    );

    await renderPage(res, 'pages/reviews.ejs', {
      title: 'FilmVerse – Reviews',
      reviews
    });
  } catch (err) {
    next(err);
  }
});

// Admin dashboard
app.get('/admin', async (req, res, next) => {
  try {
    const [[stats]] = await pool.query(
      `
        SELECT
          (SELECT COUNT(*) FROM movies) AS movies,
          (SELECT COUNT(*) FROM showtimes) AS showtimes,
          (SELECT COUNT(*) FROM reviews) AS reviews,
          (SELECT COUNT(*) FROM users) AS users
      `
    );

    const [allMovies] = await pool.query(
      `SELECT movie_id, title, release_year FROM movies ORDER BY title`
    );

    const [topRated] = await pool.query(
      `
        SELECT
          m.movie_id AS movieid,
          m.title,
          ROUND(COALESCE(AVG(r.rating), 0), 1) AS avg_rating,
          COUNT(r.review_id) AS review_count
        FROM movies m
        LEFT JOIN reviews r ON r.movie_id = m.movie_id
        GROUP BY m.movie_id
        ORDER BY avg_rating DESC, review_count DESC
        LIMIT 5
      `
    );

    const [upcomingShowtimes] = await pool.query(
      `
        SELECT
          s.showtime_id,
          m.title,
          t.name AS theatername,
          DATE_FORMAT(s.show_date, '%Y-%m-%d') AS showdate,
          DATE_FORMAT(s.show_time, '%H:%i') AS showtime,
          s.status
        FROM showtimes s
        JOIN movies m ON m.movie_id = s.movie_id
        JOIN theaters t ON t.theater_id = s.theater_id
        WHERE s.show_date >= CURDATE()
        ORDER BY s.show_date, s.show_time
        LIMIT 5
      `
    );

    const [recentReviews] = await pool.query(
      `
        SELECT
          r.review_id,
          m.title,
          u.username,
          r.rating,
          DATE_FORMAT(r.review_date, '%Y-%m-%d') AS reviewdate
        FROM reviews r
        JOIN movies m ON m.movie_id = r.movie_id
        JOIN users u ON u.user_id = r.user_id
        ORDER BY r.review_date DESC
        LIMIT 5
      `
    );

    await renderPage(res, 'admin/dashboard.ejs', {
      title: 'FilmVerse – Admin',
      stats,
      topRated,
      upcomingShowtimes,
      recentReviews,
      allMovies
    });
  } catch (err) {
    next(err);
  }
});

// Data-entry forms
// app.use('/', formsRouter); // Moved to top

// Not found
app.use((req, res) => {
  res.status(404).render('pages/not-found', {
    title: 'Page Not Found',
    message: 'The page you are looking for is not available.'
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('[ERROR]', error);
  res.status(500).render('pages/error', {
    title: 'Unexpected Error',
    message: 'We hit an unexpected error while processing your request.',
    stack: process.env.NODE_ENV === 'development' ? error.stack : null
  });
});

app.listen(PORT, () => {
  console.log(`FilmVerse app is running on http://localhost:${PORT}`);
});
