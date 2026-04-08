-- ═══════════════════════════════════════════════════════════════
-- JANASAROKAR v6 — Supabase Migration 001: Core Tables
-- Run this in Supabase SQL Editor: oojnsjlwaarxcirliaix.supabase.co
-- ═══════════════════════════════════════════════════════════════

-- MPs table
CREATE TABLE IF NOT EXISTS mps (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_np TEXT NOT NULL DEFAULT '',
  party TEXT NOT NULL,
  constituency TEXT NOT NULL DEFAULT '',
  province TEXT NOT NULL DEFAULT '',
  votes INTEGER DEFAULT 0,
  margin INTEGER DEFAULT 0,
  age INTEGER DEFAULT 0,
  gender CHAR(1) DEFAULT 'M',
  type TEXT NOT NULL DEFAULT 'FPTP',
  ethnic_group TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  is_key BOOLEAN DEFAULT FALSE,
  is_pending BOOLEAN DEFAULT FALSE,
  promises JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Constitution parts
CREATE TABLE IF NOT EXISTS constitution_parts (
  id SERIAL PRIMARY KEY,
  part_number TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_np TEXT DEFAULT '',
  article_range TEXT DEFAULT '',
  page INTEGER DEFAULT 0,
  intro TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Constitution articles
CREATE TABLE IF NOT EXISTS constitution_articles (
  id SERIAL PRIMARY KEY,
  part_id INTEGER REFERENCES constitution_parts(id),
  article_number TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_np TEXT DEFAULT '',
  original_text TEXT DEFAULT '',
  layman_explanation TEXT DEFAULT '',
  nepali_explanation TEXT DEFAULT '',
  good_aspect TEXT DEFAULT '',
  bad_aspect TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Promises
CREATE TABLE IF NOT EXISTS promises (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  icon TEXT DEFAULT '',
  title_en TEXT NOT NULL,
  title_np TEXT DEFAULT '',
  status TEXT DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE mps ENABLE ROW LEVEL SECURITY;
ALTER TABLE constitution_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE constitution_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE promises ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read mps" ON mps FOR SELECT USING (true);
CREATE POLICY "Public read constitution_parts" ON constitution_parts FOR SELECT USING (true);
CREATE POLICY "Public read constitution_articles" ON constitution_articles FOR SELECT USING (true);
CREATE POLICY "Public read promises" ON promises FOR SELECT USING (true);

-- Admin write access
CREATE POLICY "Admin write mps" ON mps FOR ALL USING (
  auth.jwt() ->> 'email' = 'nis.pokhrel@gmail.com'
);
CREATE POLICY "Admin write constitution_parts" ON constitution_parts FOR ALL USING (
  auth.jwt() ->> 'email' = 'nis.pokhrel@gmail.com'
);
CREATE POLICY "Admin write constitution_articles" ON constitution_articles FOR ALL USING (
  auth.jwt() ->> 'email' = 'nis.pokhrel@gmail.com'
);
CREATE POLICY "Admin write promises" ON promises FOR ALL USING (
  auth.jwt() ->> 'email' = 'nis.pokhrel@gmail.com'
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_mps_slug ON mps(slug);
CREATE INDEX IF NOT EXISTS idx_mps_party ON mps(party);
CREATE INDEX IF NOT EXISTS idx_mps_type ON mps(type);
CREATE INDEX IF NOT EXISTS idx_mps_province ON mps(province);
CREATE INDEX IF NOT EXISTS idx_constitution_articles_slug ON constitution_articles(slug);
CREATE INDEX IF NOT EXISTS idx_constitution_articles_part_id ON constitution_articles(part_id);
CREATE INDEX IF NOT EXISTS idx_promises_slug ON promises(slug);
CREATE INDEX IF NOT EXISTS idx_promises_status ON promises(status);
