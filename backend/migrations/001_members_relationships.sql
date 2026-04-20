-- GeneVault Schema Migration: JSON blobs → proper relational tables
-- Run this in Supabase SQL Editor

-- ========================================
-- 1. Members table
-- ========================================
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  "familyId" TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  gender TEXT DEFAULT '',
  "birthDate" TEXT DEFAULT '',
  status TEXT DEFAULT 'alive',
  "healthConditions" JSONB DEFAULT '[]'::jsonb,
  notes TEXT DEFAULT '',
  "avatarUrl" TEXT DEFAULT '',
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_family ON members("familyId");

-- ========================================
-- 2. Relationships table
-- ========================================
CREATE TABLE IF NOT EXISTS relationships (
  id TEXT PRIMARY KEY,
  "familyId" TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  "fromMemberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  "toMemberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('parent', 'spouse', 'sibling')),
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_relationships_family ON relationships("familyId");
CREATE INDEX IF NOT EXISTS idx_relationships_from ON relationships("fromMemberId");
CREATE INDEX IF NOT EXISTS idx_relationships_to ON relationships("toMemberId");

-- ========================================
-- 3. Remove JSON columns from families
-- (run AFTER migrating existing data)
-- ========================================
-- ALTER TABLE families DROP COLUMN IF EXISTS members;
-- ALTER TABLE families DROP COLUMN IF EXISTS relationships;
