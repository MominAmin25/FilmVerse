const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const router = express.Router();

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const extractFlash = (query) => {
  if (query.success) {
    return { type: 'success', message: query.message || 'Record stored successfully.' };
  }
  if (query.error) {
    return { type: 'error', message: query.error };
  }
  return null;
};

const renderWithData = (res, view, data = {}) => {
  res.render(view, data);
};

const selectAll = async (sql) => {
  const [rows] = await pool.query(sql);
  return rows;
};

const getCounts = async () => {
  const tables = ['movies', 'actors', 'users', 'showtimes', 'reviews'];
  const results = await Promise.all(
    tables.map(async (table) => {
      const [[row]] = await pool.query(`SELECT COUNT(*) AS total FROM ${table}`);
      return [table, row.total];
    })
  );
  return Object.fromEntries(results);
};


router.get('/', asyncHandler(async (req, res) => {
  const stats = await getCounts();
  renderWithData(res, 'pages/home', {
    title: 'FilmVerse Data Entry Portal',
    stats,
    generatedAt: new Date()
  });
}));

router.post('/movies/:id/delete', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).send('Invalid movie id');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('DELETE FROM showtimes WHERE movie_id = ?', [id]);

    const [result] = await conn.query(
      'DELETE FROM movies WHERE movie_id = ?',
      [id]
    );

    await conn.commit();

    if (result.affectedRows === 0) {
      return res.status(404).send('Movie not found');
    }

    res.redirect('/movies');
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});


router.get('/movies/new', asyncHandler(async (req, res) => {
  const directors = await selectAll('SELECT director_id, stage_name FROM directors ORDER BY stage_name');
  renderWithData(res, 'forms/movie', {
    title: 'Register Movie',
    directors,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/movies/new',
  [
    body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 150 }),
    body('description').optional({ checkFalsy: true }).isLength({ max: 5000 }),
    body('language').trim().notEmpty().withMessage('Language is required.').isLength({ max: 40 }),
    body('rating').optional({ checkFalsy: true }).isFloat({ min: 0, max: 10 }),
    body('release_year').isInt({ min: 1980, max: 2100 }),
    body('duration_minutes').isInt({ min: 40, max: 240 }),
    body('director_id').isInt({ min: 1 })
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    const directors = await selectAll('SELECT director_id, stage_name FROM directors ORDER BY stage_name');

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/movie', {
        title: 'Register Movie',
        directors,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { title, description, language, rating, release_year, duration_minutes, director_id } = req.body;
    try {
      await pool.execute(
        `INSERT INTO movies (title, description, language, rating, release_year, duration_minutes, director_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, description || null, language, rating || null, release_year, duration_minutes, director_id]
      );
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return renderWithData(res, 'forms/movie', {
          title: 'Register Movie',
          directors,
          old: req.body,
          errors: [{ msg: 'A movie with this title and release year already exists.' }],
          flash: { type: 'error', message: 'Unable to save movie.' }
        });
      }
      throw err;
    }

    return res.redirect(`/movies/new?success=1&message=${encodeURIComponent(`Movie “${title}” saved.`)}`);
  })
);

router.get('/actors/new', asyncHandler(async (req, res) => {
  renderWithData(res, 'forms/actor', {
    title: 'Register Actor',
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/actors/new',
  [
    body('first_name').trim().notEmpty().isLength({ max: 50 }),
    body('last_name').trim().notEmpty().isLength({ max: 50 }),
    body('gender').isIn(['Female', 'Male', 'Non-Binary', 'Other']),
    body('dob').isISO8601().toDate(),
    body('nationality').trim().notEmpty().isLength({ max: 80 })
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/actor', {
        title: 'Register Actor',
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { first_name, last_name, gender, dob, nationality } = req.body;
    await pool.execute(
      `INSERT INTO actors (first_name, last_name, gender, dob, nationality)
       VALUES (?, ?, ?, ?, ?)`,
      [first_name, last_name, gender, dob, nationality]
    );

    return res.redirect(`/actors/new?success=1&message=${encodeURIComponent(`Actor “${first_name} ${last_name}” saved.`)}`);
  })
);

router.get('/users/new', asyncHandler(async (req, res) => {
  const theaters = await selectAll('SELECT theater_id, name FROM theaters ORDER BY name');
  renderWithData(res, 'forms/user', {
    title: 'Register User',
    theaters,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/users/new',
  [
    body('username').trim().notEmpty().isLength({ min: 4, max: 50 }),
    body('email').normalizeEmail().isEmail(),
    body('password').isLength({ min: 8 }),
    body('role').isIn(['admin', 'critic', 'staff', 'fan']),
    body('registration_date').isISO8601(),
    body('theater_id').optional({ checkFalsy: true }).isInt({ min: 1 })
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    const theaters = await selectAll('SELECT theater_id, name FROM theaters ORDER BY name');

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/user', {
        title: 'Register User',
        theaters,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { username, email, password, role, registration_date, theater_id } = req.body;
    const password_hash = await bcrypt.hash(password, 10);
    await pool.execute(
      `INSERT INTO users (username, password_hash, email, role, registration_date, theater_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [username, password_hash, email, role, registration_date, theater_id || null]
    );

    return res.redirect(`/users/new?success=1&message=${encodeURIComponent(`User “${username}” saved.`)}`);
  })
);

router.get('/reviews/new', asyncHandler(async (req, res) => {
  const [movies, users] = await Promise.all([
    selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
    selectAll('SELECT user_id, username FROM users ORDER BY username')
  ]);
  renderWithData(res, 'forms/review', {
    title: 'Register Review',
    movies,
    users,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/reviews/new',
  [
    body('movie_id').isInt({ min: 1 }),
    body('user_id').isInt({ min: 1 }),
    body('rating').isInt({ min: 1, max: 10 }),
    body('comment').trim().isLength({ min: 10, max: 500 }),
    body('review_date').isISO8601()
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    const [movies, users] = await Promise.all([
      selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
      selectAll('SELECT user_id, username FROM users ORDER BY username')
    ]);

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/review', {
        title: 'Register Review',
        movies,
        users,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { movie_id, user_id, rating, comment, review_date } = req.body;
    await pool.execute(
      `INSERT INTO reviews (movie_id, user_id, rating, comment, review_date)
       VALUES (?, ?, ?, ?, ?)`,
      [movie_id, user_id, rating, comment, review_date]
    );

    return res.redirect(`/reviews/new?success=1&message=${encodeURIComponent('Review submitted.')}`);
  })
);

router.get('/showtimes/new', asyncHandler(async (req, res) => {
  const [movies, theaters, users] = await Promise.all([
    selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
    selectAll('SELECT theater_id, name FROM theaters ORDER BY name'),
    selectAll('SELECT user_id, username FROM users ORDER BY username')
  ]);
  renderWithData(res, 'forms/showtime', {
    title: 'Schedule Showtime',
    movies,
    theaters,
    users,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/showtimes/new',
  [
    body('movie_id').isInt({ min: 1 }),
    body('theater_id').isInt({ min: 1 }),
    body('scheduled_by').optional({ checkFalsy: true }).isInt({ min: 1 }),
    body('show_date').isISO8601(),
    body('show_time').matches(/^\d{2}:\d{2}$/),
    body('price').isFloat({ min: 0 }),
    body('format_type').isIn(['2D', '3D', 'IMAX', 'Dolby']),
    body('status').isIn(['Scheduled', 'Cancelled', 'Completed'])
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    const [movies, theaters, users] = await Promise.all([
      selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
      selectAll('SELECT theater_id, name FROM theaters ORDER BY name'),
      selectAll('SELECT user_id, username FROM users ORDER BY username')
    ]);

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/showtime', {
        title: 'Schedule Showtime',
        movies,
        theaters,
        users,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { movie_id, theater_id, scheduled_by, show_date, show_time, price, format_type, status } = req.body;
    await pool.execute(
      `INSERT INTO showtimes (movie_id, theater_id, scheduled_by, show_date, show_time, price, format_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [movie_id, theater_id, scheduled_by || null, show_date, `${show_time}:00`, price, format_type, status]
    );

    return res.redirect(`/showtimes/new?success=1&message=${encodeURIComponent('Showtime scheduled.')}`);
  })
);

router.get('/box-office/new', asyncHandler(async (req, res) => {
  const [movies, theaters] = await Promise.all([
    selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
    selectAll('SELECT theater_id, name FROM theaters ORDER BY name')
  ]);
  renderWithData(res, 'forms/box-office', {
    title: 'Log Box Office Report',
    movies,
    theaters,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

router.post(
  '/box-office/new',
  [
    body('movie_id').isInt({ min: 1 }),
    body('theater_id').isInt({ min: 1 }),
    body('report_date').isISO8601(),
    body('region').trim().notEmpty().isLength({ max: 80 }),
    body('collection_usd').isFloat({ min: 0 }),
    body('notes').optional({ checkFalsy: true }).isLength({ max: 255 })
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    const [movies, theaters] = await Promise.all([
      selectAll('SELECT movie_id, title FROM movies ORDER BY title'),
      selectAll('SELECT theater_id, name FROM theaters ORDER BY name')
    ]);

    if (!errors.isEmpty()) {
      return renderWithData(res, 'forms/box-office', {
        title: 'Log Box Office Report',
        movies,
        theaters,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { movie_id, theater_id, report_date, region, collection_usd, notes } = req.body;
    await pool.execute(
      `INSERT INTO box_office_reports (movie_id, theater_id, report_date, region, collection_usd, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [movie_id, theater_id, report_date, region, collection_usd, notes || null]
    );

    return res.redirect(`/box-office/new?success=1&message=${encodeURIComponent('Box office report saved.')}`);
  })
);

// Edit Movie (GET)
router.get('/movies/:id/edit', asyncHandler(async (req, res) => {
  const movieId = req.params.id;
  const directors = await selectAll('SELECT director_id, stage_name FROM directors ORDER BY stage_name');
  const [[movie]] = await pool.query('SELECT * FROM movies WHERE movie_id = ?', [movieId]);

  if (!movie) {
    return res.status(404).render('pages/not-found', {
      title: 'Movie Not Found',
      message: 'The movie you are trying to edit does not exist.'
    });
  }

  renderWithData(res, 'forms/edit-movie', {
    title: `Edit ${movie.title}`,
    directors,
    movie,
    old: {},
    errors: [],
    flash: extractFlash(req.query)
  });
}));

// Edit Movie (POST)
router.post(
  '/movies/:id/edit',
  [
    body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 150 }),
    body('description').optional({ checkFalsy: true }).isLength({ max: 5000 }),
    body('language').trim().notEmpty().withMessage('Language is required.').isLength({ max: 40 }),
    body('rating').optional({ checkFalsy: true }).isFloat({ min: 0, max: 10 }),
    body('release_year').isInt({ min: 1980, max: 2100 }),
    body('duration_minutes').isInt({ min: 40, max: 240 }),
    body('director_id').isInt({ min: 1 })
  ],
  asyncHandler(async (req, res) => {
    const movieId = req.params.id;
    const errors = validationResult(req);
    const directors = await selectAll('SELECT director_id, stage_name FROM directors ORDER BY stage_name');

    if (!errors.isEmpty()) {
      // Re-fetch movie to keep context if validation fails, but overwrite with submitted body
      const [[movie]] = await pool.query('SELECT * FROM movies WHERE movie_id = ?', [movieId]);
      return renderWithData(res, 'forms/edit-movie', {
        title: `Edit ${movie ? movie.title : 'Movie'}`,
        directors,
        movie,
        old: req.body,
        errors: errors.array(),
        flash: { type: 'error', message: 'Please fix the highlighted issues.' }
      });
    }

    const { title, description, language, rating, release_year, duration_minutes, director_id } = req.body;

    try {
      await pool.execute(
        `UPDATE movies 
         SET title=?, description=?, language=?, rating=?, release_year=?, duration_minutes=?, director_id=?
         WHERE movie_id=?`,
        [title, description || null, language, rating || null, release_year, duration_minutes, director_id, movieId]
      );
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const [[movie]] = await pool.query('SELECT * FROM movies WHERE movie_id = ?', [movieId]);
        return renderWithData(res, 'forms/edit-movie', {
          title: `Edit ${movie ? movie.title : 'Movie'}`,
          directors,
          movie,
          old: req.body,
          errors: [{ msg: 'A movie with this title and release year already exists.' }],
          flash: { type: 'error', message: 'Unable to update movie.' }
        });
      }
      throw err;
    }

    return res.redirect(`/admin?success=1&message=${encodeURIComponent(`Movie “${title}” updated.`)}`);
  })
);

// Delete Movie (POST)
router.post('/movies/:id/delete', asyncHandler(async (req, res) => {
  const movieId = req.params.id;
  await pool.execute('DELETE FROM movies WHERE movie_id = ?', [movieId]);
  return res.redirect(`/admin?success=1&message=${encodeURIComponent('Movie deleted successfully.')}`);
}));

module.exports = router;
