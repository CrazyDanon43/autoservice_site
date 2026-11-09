import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('client', 'master', 'admin', 'manager')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price_rub INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  master_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  car_model TEXT,
  notes TEXT,
  final_price_rub INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_master_date ON appointments (master_id, slot_date, start_time);
CREATE INDEX IF NOT EXISTS idx_appointments_client_date ON appointments (client_id, slot_date);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments (slot_date);

CREATE TABLE IF NOT EXISTS telegram_links (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  chat_id BIGINT NOT NULL UNIQUE,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS telegram_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointment_comments (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  needs_approval BOOLEAN NOT NULL DEFAULT FALSE,
  approval_status TEXT,
  extra_price_rub INTEGER,
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_appointment ON appointment_comments (appointment_id, created_at);

ALTER TABLE appointment_comments ADD COLUMN IF NOT EXISTS needs_approval BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE appointment_comments ADD COLUMN IF NOT EXISTS approval_status TEXT;
ALTER TABLE appointment_comments ADD COLUMN IF NOT EXISTS extra_price_rub INTEGER;
ALTER TABLE appointment_comments ADD COLUMN IF NOT EXISTS answered_at TIMESTAMPTZ;
`;

const ensureRoleManager = `
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint c
    WHERE c.conname = 'users_role_check' AND c.conrelid = 'users'::regclass
      AND pg_get_constraintdef(c.oid) NOT LIKE '%manager%'
  ) THEN
    ALTER TABLE users DROP CONSTRAINT users_role_check;
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('client', 'master', 'admin', 'manager'));
  END IF;
END
$$;
`;

const ensurePriceColumn = `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS final_price_rub INTEGER;`;

const ensureUserUnique = `
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'telegram_links_user_id_key') THEN
    ALTER TABLE telegram_links ADD CONSTRAINT telegram_links_user_id_key UNIQUE (user_id);
  END IF;
END
$$;
`;

export async function migrate() {
  await pool.query(schema);
  await pool.query(ensureRoleManager);
  await pool.query(ensurePriceColumn);
  await pool.query(ensureUserUnique);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrate()
    .then(() => {
      console.log('Миграции выполнены');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
