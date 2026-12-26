-- CSE8603 | MADINA RAZAQI | 2877911 | niche-14
-- Alumni Bridge schema: users 1—1 alumni 1—N asks N—1 users (student)

DROP TABLE IF EXISTS asks;
DROP TABLE IF EXISTS alumni;
DROP TABLE IF EXISTS users;

-- Everyone who can log in
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(10)  NOT NULL CHECK (role IN ('student', 'alumnus')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Mentor profile. UNIQUE user_id = one profile per user
CREATE TABLE alumni (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER      NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  grad_year  INTEGER      NOT NULL CHECK (grad_year BETWEEN 1960 AND 2026),
  company    VARCHAR(100) NOT NULL,
  position   VARCHAR(100) NOT NULL,
  fields     TEXT[]       NOT NULL,
  about      TEXT         NOT NULL DEFAULT '',
  open_slots INTEGER      NOT NULL DEFAULT 1 CHECK (open_slots >= 0)
);

-- Mentorship request from a student to a mentor
CREATE TABLE asks (
  id         SERIAL PRIMARY KEY,
  alumnus_id INTEGER     NOT NULL REFERENCES alumni(id) ON DELETE CASCADE,
  student_id INTEGER     NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  goal       VARCHAR(20) NOT NULL CHECK (goal IN ('cv-review', 'mock-interview', 'career-advice', 'project-feedback')),
  format     VARCHAR(10) NOT NULL CHECK (format IN ('online', 'on-campus', 'chat')),
  message    TEXT        NOT NULL,
  stage      VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (stage IN ('pending', 'accepted', 'declined', 'completed')),
  reply      TEXT        NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A student can have only one active request per mentor
CREATE UNIQUE INDEX one_active_ask ON asks (alumnus_id, student_id)
  WHERE stage IN ('pending', 'accepted');
