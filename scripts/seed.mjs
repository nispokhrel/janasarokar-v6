/**
 * JANASAROKAR v6 — Supabase Seed Script
 * 
 * Reads extracted JSON data and inserts into Supabase tables.
 * Run: SUPABASE_SERVICE_KEY=your_key node scripts/seed.mjs
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = 'https://oojnsjlwaarxcirliaix.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ Set SUPABASE_SERVICE_KEY env var (service_role key from Supabase dashboard)');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

function loadJSON(filename) {
  return JSON.parse(readFileSync(resolve(__dirname, '../data', filename), 'utf-8'));
}

async function seedMPs() {
  const mps = loadJSON('mps.json');
  console.log(`\n🏛️  Seeding ${mps.length} MPs...`);

  const rows = mps.map(mp => ({
    slug: mp.slug,
    name_en: mp.name_en,
    name_np: mp.name_np || '',
    party: mp.party,
    constituency: mp.constituency || '',
    province: mp.province || '',
    votes: mp.votes || 0,
    margin: mp.margin || 0,
    age: mp.age || 0,
    gender: mp.gender || 'M',
    type: mp.type || 'FPTP',
    ethnic_group: mp.group || '',
    photo_url: mp.photo_url || '',
    bio: mp.bio || '',
    is_key: mp.is_key || false,
    is_pending: mp.is_pending || false,
    promises: typeof mp.promises === 'string' ? JSON.parse(mp.promises) : (mp.promises || []),
  }));

  // Upsert in batches of 50
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const { error } = await supabase
      .from('mps')
      .upsert(batch, { onConflict: 'slug' });
    if (error) {
      console.error(`  ❌ Batch ${i}-${i + batch.length}: ${error.message}`);
    } else {
      console.log(`  ✅ Batch ${i + 1}-${i + batch.length} inserted`);
    }
  }

  // Verify
  const { count } = await supabase.from('mps').select('*', { count: 'exact', head: true });
  console.log(`  📊 Total MPs in DB: ${count}`);
}

async function seedConstitution() {
  const parts = loadJSON('constitution-parts.json');
  const articles = loadJSON('constitution-articles.json');

  console.log(`\n📜 Seeding ${parts.length} Constitution Parts...`);
  
  // Insert parts
  for (const part of parts) {
    const { error } = await supabase
      .from('constitution_parts')
      .upsert({
        id: part.id,
        part_number: part.part_number || `Part ${part.id}`,
        title_en: part.title_en,
        title_np: part.title_np || '',
        article_range: part.article_range || '',
        page: part.page || 0,
        intro: part.intro || '',
      }, { onConflict: 'id' });
    if (error) console.error(`  ❌ Part ${part.id}: ${error.message}`);
  }
  console.log(`  ✅ ${parts.length} parts inserted`);

  console.log(`\n📖 Seeding ${articles.length} Constitution Articles...`);
  
  // Insert articles in batches
  const articleRows = articles.map(a => ({
    part_id: a.part_id,
    article_number: a.article_number,
    slug: a.slug,
    title_en: a.title_en,
    title_np: a.title_np || '',
    original_text: a.original_text || '',
    layman_explanation: a.layman_explanation || '',
    nepali_explanation: a.nepali_explanation || '',
    good_aspect: a.good_aspect || '',
    bad_aspect: a.bad_aspect || '',
  }));

  for (let i = 0; i < articleRows.length; i += 50) {
    const batch = articleRows.slice(i, i + 50);
    const { error } = await supabase
      .from('constitution_articles')
      .upsert(batch, { onConflict: 'slug' });
    if (error) {
      console.error(`  ❌ Articles batch ${i}: ${error.message}`);
    } else {
      console.log(`  ✅ Articles ${i + 1}-${i + batch.length} inserted`);
    }
  }

  const { count } = await supabase.from('constitution_articles').select('*', { count: 'exact', head: true });
  console.log(`  📊 Total articles in DB: ${count}`);
}

async function seedPromises() {
  const promises = loadJSON('promises.json');
  console.log(`\n🎯 Seeding ${promises.length} Promises...`);

  const rows = promises.map(p => ({
    slug: p.slug,
    category: p.category,
    icon: p.icon || '',
    title_en: p.title_en,
    title_np: p.title_np || '',
    status: p.status || 'pending',
    progress: p.progress || 0,
  }));

  const { error } = await supabase
    .from('promises')
    .upsert(rows, { onConflict: 'slug' });

  if (error) {
    console.error(`  ❌ ${error.message}`);
  } else {
    console.log(`  ✅ ${promises.length} promises inserted`);
  }

  const { count } = await supabase.from('promises').select('*', { count: 'exact', head: true });
  console.log(`  📊 Total promises in DB: ${count}`);
}

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log('  JANASAROKAR v6 — Supabase Seed Script');
  console.log('═══════════════════════════════════════════');
  console.log(`  Target: ${SUPABASE_URL}`);

  try {
    await seedMPs();
    await seedConstitution();
    await seedPromises();

    console.log('\n═══════════════════════════════════════════');
    console.log('  ✅ SEED COMPLETE');
    console.log('  Expected: 275 MPs, 35 Parts, 310 Articles, 48 Promises');
    console.log('═══════════════════════════════════════════\n');
  } catch (err) {
    console.error('\n❌ Fatal error:', err.message);
    process.exit(1);
  }
}

main();
