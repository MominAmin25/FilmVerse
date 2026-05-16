USE filmverse_db;

-- Directors
INSERT INTO directors (first_name, last_name, nationality, dob, company) VALUES
('Ava','Reed','Canadian','1970-04-13','Northlight Studios'),
('Mateo','Santos','Spanish','1965-02-22','Solaris Films'),
('Noor','Rahman','Pakistani','1978-11-04','Khyber Pictures'),
('Emilia','Hoffman','German','1982-06-30','BlueRidge Media'),
('Caleb','Olsen','American','1975-12-15','Aurora Works'),
('Priya','Deshmukh','Indian','1984-03-09','Monsoon House'),
('Jonas','Nguyen','Vietnamese','1972-09-19','Lotus Gate'),
('Lucia','Bianchi','Italian','1969-08-07','Mediterraneo Film'),
('Ethan','Walker','British','1980-10-02','Thameslight'),
('Sofia','Martel','French','1977-01-17','Atelier Lumiere');

-- Producers
INSERT INTO producers (first_name, last_name, company) VALUES
('Liam','Stone','Northlight Studios'),
('Maya','Iqbal','Aurora Works'),
('Hugo','Berger','BlueRidge Media'),
('Sana','Qureshi','Monsoon House'),
('Victor','Chang','Lotus Gate'),
('Rosa','Ventura','Mediterraneo Film'),
('Henry','Coleman','Thameslight'),
('Amelia','Price','Northlight Studios'),
('Olivia','Chen','Solaris Films'),
('Nadia','Farooq','Khyber Pictures');

-- Genres
INSERT INTO genres (name, description) VALUES
('Drama','Character-driven dramatic narratives'),
('Thriller','High tension, mystery, and suspense'),
('Sci-Fi','Stories featuring futuristic science or tech'),
('Adventure','High stakes journeys and explorations'),
('Comedy','Light-hearted plots with humor'),
('Documentary','Non-fiction narrative storytelling'),
('Fantasy','Magic, mythic beings, or alternate worlds'),
('Romance','Love-centered character arcs'),
('Action','High-paced conflict and stunts'),
('Historical','Stories rooted in real periods or figures');

-- Awards
INSERT INTO awards (name, category, year) VALUES
('Global Film Awards','Best Picture',2022),
('Global Film Awards','Best Director',2022),
('Continental Laurels','Best Actor',2021),
('Continental Laurels','Best Actress',2020),
('Indie Spirit','Cinematography',2023),
('Indie Spirit','Screenplay',2020),
('Viewers Choice','Most Popular Film',2021),
('Critics Circle','Best Ensemble',2022),
('Harmony Awards','Original Score',2020),
('Festival Apex','Grand Jury',2022),
('Continental Laurels','Best Actor',2019),
('Continental Laurels','Best Actress',2023),
('Critics Circle','Best Ensemble',2021),
('Global Film Awards','Best Picture',2021),
('Global Film Awards','Best Picture',2024),
('Global Film Awards','Best Director',2023);

-- Theaters
INSERT INTO theaters (name, location, capacity, contact_email) VALUES
('Aurora Downtown','Chicago, USA',420,'contact@auroradowntown.com'),
('Lotus Prime','Hanoi, Vietnam',360,'info@lotusprime.vn'),
('Cascade Grand','Vancouver, Canada',510,'hello@cascadegrand.ca'),
('Monsoon Galleria','Mumbai, India',520,'support@monsoongalleria.in'),
('Mediterraneo Max','Rome, Italy',445,'ciao@medimax.it'),
('BlueRidge Luxe','Berlin, Germany',400,'service@blueridge.de'),
('Thameslight Central','London, UK',530,'admin@thameslight.co.uk'),
('Solaris Bay','Barcelona, Spain',380,'hola@solarisbay.es'),
('Northlight Beacon','Toronto, Canada',460,'team@northlightbeacon.ca'),
('Khyber Premiere','Islamabad, Pakistan',350,'desk@khyberpremiere.pk');

-- Movies
INSERT INTO movies (title, description, language, rating, release_year, duration_minutes, director_id) VALUES
('Fractured Echoes','A journalist uncovers a covert memory experiment.','English',8.6,2021,128,1),
('Desert of Starlight','Explorers race to map a celestial desert.','English',7.9,2020,117,2),
('River of Ciphers','A codebreaker returns to her hometown.','Urdu',8.2,2019,124,3),
('Glass Atlas','Cartographers battle a data heist.','German',8.1,2022,131,4),
('Embers of Tomorrow','Communities rebuild after a solar storm.','English',8.9,2023,142,5),
('Monsoon Letters','A chef hunts for her grandmother’s recipes.','Hindi',7.8,2019,115,6),
('Lotus Frontier','Scientists terraform floating farms.','Vietnamese',8.0,2021,121,7),
('Salt of the Sea','Divers document submerged cities.','Italian',7.6,2020,109,8),
('Dial of Tides','A musician manipulates ocean rhythms.','English',8.3,2022,126,9),
('Midnight Atelier','An artist collective hides a whistleblower.','French',8.5,2023,134,10);

-- Actors
INSERT INTO actors (first_name, last_name, gender, dob, nationality) VALUES
('Zara','Khan','Female','1990-05-18','Pakistani'),
('Lucas','Bennett','Male','1985-02-09','Canadian'),
('Mina','Lopez','Female','1992-11-26','Spanish'),
('Hiro','Tanaka','Male','1983-07-14','Japanese'),
('Elena','Rossi','Female','1988-03-01','Italian'),
('Omar','Yousaf','Male','1981-08-30','Pakistani'),
('Sienna','Ward','Female','1994-12-22','British'),
('Noah','Fraser','Male','1987-04-03','American'),
('Linh','Pham','Female','1991-09-07','Vietnamese'),
('Jules','Mercier','Non-Binary','1990-01-19','French');

-- Users
INSERT INTO users (username, password_hash, email, role, registration_date, theater_id) VALUES
('aurora_mgr','$2b$10$abcdefghijklmnopqrstuvabcdefghi1234567890123456789012','manager@auroracinema.com','admin','2023-01-15',1),
('lotus_ops','$2b$10$vwxabcdefghijklmnopqrsuvabcdefghi1234567890123456789','staff@lotusprime.vn','staff','2023-02-10',2),
('cascade_critic','$2b$10$qrstuvabcdefghijklmnopabcdefghi123456789012345678','critic@cascadegrand.ca','critic','2023-03-05',3),
('monsoon_host','$2b$10$jklmnopabcdefghijklqrstuabcdefghi1234567890123456','host@monsoongalleria.in','staff','2023-04-03',4),
('medimax_admin','$2b$10$cdefghijklmnopqrstuvwxabcdefghi1234567890123456','admin@medimax.it','admin','2023-05-01',5),
('thameslight_rep','$2b$10$uvwxyzabcdefghijklmnopabcdefghi1234567890123','rep@thameslight.co.uk','staff','2023-05-23',7),
('solaris_viewer','$2b$10$mnopqrabcdefghijklstavwxyzabcdefghi123456789','viewer@solarisbay.es','fan','2023-06-12',8),
('northlight_fan','$2b$10$fghijklmnopqrstuvwxabcdefghi123456789012345678','fan@northlightbeacon.ca','fan','2023-07-08',9),
('khyber_mod','$2b$10$abcdefgijklmnopqrstuvwxhijklmnop12345678901234','mod@khyberpremiere.pk','admin','2023-08-19',10),
('open_reviewer','$2b$10$lmnopqrstuvwxabcdefghijklmnop12345678901234','open@critics.org','critic','2023-09-02',NULL);

-- Movie Producers
INSERT INTO movie_producers (movie_id, producer_id, responsibility) VALUES
(1,1,'Lead'),
(1,8,'Executive'),
(2,9,'Lead'),
(3,2,'Lead'),
(4,3,'Lead'),
(5,4,'Lead'),
(6,5,'Lead'),
(7,6,'Lead'),
(8,7,'Lead'),
(9,10,'Lead'),
(10,1,'Executive'),
(5,3,'Co-Producer');

-- Movie Genres
INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1,2),(1,3),(1,1),
(2,4),(2,9),
(3,1),(3,3),
(4,2),(4,9),
(5,1),(5,3),(5,9),
(6,1),(6,8),
(7,3),(7,7),(7,4),
(8,6),(8,4),
(9,7),(9,1),
(10,1),(10,2),(10,8);

-- Movie Actor Roles
INSERT INTO movie_actor_roles (movie_id, actor_id, character_name, billing_order) VALUES
(1,1,'Leena Qureshi',1),
(1,2,'Mason Clarke',2),
(2,3,'Ines Navarro',1),
(2,4,'Kenji Hayate',2),
(3,5,'Rosa D Angelo',1),
(3,6,'Yusuf Rahimi',2),
(4,7,'Clara Wynn',1),
(5,8,'Jonas Pike',1),
(6,9,'Mai Nguyen',1),
(7,10,'Alix Moreau',1),
(8,5,'Livia Serrano',1),
(9,2,'Ezra Pike',1),
(10,7,'Vera Lowell',1);

-- Actor Awards
INSERT INTO actor_awards (actor_id, award_id) VALUES
(1,3),
(2,8),
(3,4),
(4,11),
(5,12),
(6,6),
(7,13),
(8,3),
(9,12),
(10,8);

-- Movie Awards
INSERT INTO movie_awards (movie_id, award_id) VALUES
(1,1),
(1,2),
(2,7),
(3,6),
(4,5),
(5,15),
(6,9),
(7,10),
(8,14),
(9,16);

-- Showtimes
INSERT INTO showtimes (movie_id, theater_id, scheduled_by, show_date, show_time, price, format_type, status) VALUES
(1,1,1,'2024-01-15','18:30:00',15.99,'IMAX','Scheduled'),
(2,2,2,'2024-01-16','20:00:00',12.50,'2D','Scheduled'),
(3,3,3,'2024-01-17','19:00:00',18.00,'Dolby','Completed'),
(4,4,4,'2024-01-17','21:00:00',11.75,'2D','Scheduled'),
(5,5,5,'2024-01-18','18:00:00',16.50,'IMAX','Scheduled'),
(6,6,6,'2024-01-18','20:15:00',13.00,'2D','Cancelled'),
(7,7,6,'2024-01-19','17:45:00',14.25,'3D','Scheduled'),
(8,8,7,'2024-01-19','19:30:00',12.00,'2D','Scheduled'),
(9,9,8,'2024-01-20','21:15:00',17.50,'Dolby','Scheduled'),
(10,10,9,'2024-01-20','18:45:00',10.99,'2D','Scheduled');

-- Box Office Reports
INSERT INTO box_office_reports (movie_id, theater_id, report_date, region, collection_usd, notes) VALUES
(1,1,'2024-01-16','Midwest USA',185000.50,'Opening weekend surge'),
(2,2,'2024-01-17','Vietnam North',145200.10,'Strong pre-sales'),
(3,3,'2024-01-18','British Columbia',132500.00,'Holdover audience'),
(4,4,'2024-01-19','Western India',167800.75,'Festival tie-in'),
(5,5,'2024-01-20','Central Italy',210430.33,'Premium seats sold out'),
(6,6,'2024-01-21','Germany',98000.90,'Weather impact'),
(7,7,'2024-01-22','United Kingdom',158700.60,'STEM outreach screenings'),
(8,8,'2024-01-23','Catalonia',120450.20,'Documentary crowd'),
(9,9,'2024-01-24','Ontario',200345.15,'Music schools partnership'),
(10,10,'2024-01-25','Pakistan Capital',110780.80,'Evening shows packed');

-- Reviews
INSERT INTO reviews (movie_id, user_id, rating, comment, review_date) VALUES
(1,3,9,'Meticulous pacing with immersive score.','2024-01-18'),
(2,3,8,'Spectacular vistas with heartfelt performances.','2024-01-19'),
(3,3,9,'Thrilling encryption mystery grounded in family.','2024-01-20'),
(4,3,7,'Technical but rewarding world-building.','2024-01-21'),
(5,3,10,'Heartening post-crisis story.','2024-01-22'),
(6,3,8,'Comforting culinary adventure.','2024-01-23'),
(7,3,8,'Ambitious eco-engineering drama.','2024-01-24'),
(8,3,7,'Meditative yet tense.','2024-01-25'),
(9,3,9,'Inventive sonic motifs throughout.','2024-01-26'),
(10,3,9,'Art collective thriller with punch.','2024-01-27');
