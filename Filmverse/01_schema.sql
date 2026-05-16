-- FilmVerse Schema Definition (Deliverable 2)
DROP DATABASE IF EXISTS filmverse_db;
CREATE DATABASE filmverse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE filmverse_db;

-- Lookup and master tables
CREATE TABLE directors (
    director_id      INT AUTO_INCREMENT PRIMARY KEY,
    first_name       VARCHAR(50) NOT NULL,
    last_name        VARCHAR(50) NOT NULL,
    stage_name       VARCHAR(120) GENERATED ALWAYS AS (CONCAT(first_name, ' ', last_name)) STORED,
    nationality      VARCHAR(80),
    dob              DATE,
    company          VARCHAR(120),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_director_full (first_name, last_name, dob)
);

CREATE TABLE producers (
    producer_id      INT AUTO_INCREMENT PRIMARY KEY,
    first_name       VARCHAR(50) NOT NULL,
    last_name        VARCHAR(50) NOT NULL,
    company          VARCHAR(120),
    UNIQUE KEY uq_producer_full (first_name, last_name)
);

CREATE TABLE genres (
    genre_id         INT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(60) NOT NULL UNIQUE,
    description      VARCHAR(255)
);

CREATE TABLE awards (
    award_id         INT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(80) NOT NULL,
    category         VARCHAR(80) NOT NULL,
    year             YEAR NOT NULL,
    UNIQUE KEY uq_award (name, category, year)
);

CREATE TABLE theaters (
    theater_id       INT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(120) NOT NULL UNIQUE,
    location         VARCHAR(120) NOT NULL,
    capacity         INT NOT NULL CHECK (capacity BETWEEN 50 AND 800),
    contact_email    VARCHAR(120)
);

CREATE TABLE movies (
    movie_id         INT AUTO_INCREMENT PRIMARY KEY,
    title            VARCHAR(150) NOT NULL,
    description      TEXT,
    language         VARCHAR(40) NOT NULL DEFAULT 'English',
    rating           DECIMAL(3,1) CHECK (rating BETWEEN 0 AND 10),
    release_year     YEAR NOT NULL CHECK (release_year >= 1980),
    duration_minutes SMALLINT NOT NULL CHECK (duration_minutes BETWEEN 40 AND 240),
    director_id      INT NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_movies_director FOREIGN KEY (director_id)
        REFERENCES directors(director_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    UNIQUE KEY uq_movie_title_year (title, release_year)
);

CREATE TABLE actors (
    actor_id         INT AUTO_INCREMENT PRIMARY KEY,
    first_name       VARCHAR(50) NOT NULL,
    last_name        VARCHAR(50) NOT NULL,
    gender           ENUM('Female', 'Male', 'Non-Binary', 'Other') NOT NULL,
    dob              DATE NOT NULL,
    nationality      VARCHAR(80) NOT NULL
);

CREATE TABLE users (
    user_id          INT AUTO_INCREMENT PRIMARY KEY,
    username         VARCHAR(50) NOT NULL UNIQUE,
    password_hash    CHAR(60) NOT NULL,
    email            VARCHAR(120) NOT NULL UNIQUE,
    role             ENUM('admin','critic','staff','fan') NOT NULL DEFAULT 'fan',
    registration_date DATE NOT NULL,
    theater_id       INT,
    CONSTRAINT fk_users_theater FOREIGN KEY (theater_id)
        REFERENCES theaters(theater_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- Relationship tables
CREATE TABLE movie_producers (
    movie_id         INT NOT NULL,
    producer_id      INT NOT NULL,
    responsibility   ENUM('Lead','Co-Producer','Line Producer','Executive') NOT NULL,
    PRIMARY KEY (movie_id, producer_id),
    CONSTRAINT fk_mp_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_mp_producer FOREIGN KEY (producer_id)
        REFERENCES producers(producer_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE movie_genres (
    movie_id         INT NOT NULL,
    genre_id         INT NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    CONSTRAINT fk_mg_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_mg_genre FOREIGN KEY (genre_id)
        REFERENCES genres(genre_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE movie_actor_roles (
    movie_id         INT NOT NULL,
    actor_id         INT NOT NULL,
    character_name   VARCHAR(120) NOT NULL,
    billing_order    TINYINT NOT NULL CHECK (billing_order BETWEEN 1 AND 20),
    PRIMARY KEY (movie_id, actor_id),
    CONSTRAINT fk_mar_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_mar_actor FOREIGN KEY (actor_id)
        REFERENCES actors(actor_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE actor_awards (
    actor_id         INT NOT NULL,
    award_id         INT NOT NULL,
    PRIMARY KEY (actor_id, award_id),
    CONSTRAINT fk_aa_actor FOREIGN KEY (actor_id)
        REFERENCES actors(actor_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_aa_award FOREIGN KEY (award_id)
        REFERENCES awards(award_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE movie_awards (
    movie_id         INT NOT NULL,
    award_id         INT NOT NULL,
    PRIMARY KEY (movie_id, award_id),
    CONSTRAINT fk_ma_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_ma_award FOREIGN KEY (award_id)
        REFERENCES awards(award_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE showtimes (
    showtime_id      INT AUTO_INCREMENT PRIMARY KEY,
    movie_id         INT NOT NULL,
    theater_id       INT NOT NULL,
    scheduled_by     INT,
    show_date        DATE NOT NULL,
    show_time        TIME NOT NULL,
    price            DECIMAL(8,2) NOT NULL CHECK (price >= 0),
    format_type      ENUM('2D','3D','IMAX','Dolby') NOT NULL DEFAULT '2D',
    status           ENUM('Scheduled','Cancelled','Completed') NOT NULL DEFAULT 'Scheduled',
    CONSTRAINT fk_showtime_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_showtime_theater FOREIGN KEY (theater_id)
        REFERENCES theaters(theater_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_showtime_user FOREIGN KEY (scheduled_by)
        REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    UNIQUE KEY uq_showtime_slot (theater_id, show_date, show_time)
);

CREATE TABLE box_office_reports (
    box_office_id    INT AUTO_INCREMENT PRIMARY KEY,
    movie_id         INT NOT NULL,
    theater_id       INT NOT NULL,
    report_date      DATE NOT NULL,
    region           VARCHAR(80) NOT NULL,
    collection_usd   DECIMAL(12,2) NOT NULL CHECK (collection_usd >= 0),
    notes            VARCHAR(255),
    CONSTRAINT fk_bo_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_bo_theater FOREIGN KEY (theater_id)
        REFERENCES theaters(theater_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE reviews (
    review_id        INT AUTO_INCREMENT PRIMARY KEY,
    movie_id         INT NOT NULL,
    user_id          INT NOT NULL,
    rating           TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 10),
    comment          TEXT,
    review_date      DATE NOT NULL,
    UNIQUE KEY uq_review_once (movie_id, user_id),
    CONSTRAINT fk_review_movie FOREIGN KEY (movie_id)
        REFERENCES movies(movie_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_review_user FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE CASCADE
);
