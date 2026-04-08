/**
 * JANASAROKAR v6 — Data Access Layer
 * 
 * Reads from local JSON files at build time (for static generation).
 * When Supabase tables are seeded, can switch to Supabase queries.
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { MP, ConstitutionPart, ConstitutionArticle, Promise } from './types';

function loadJSON<T>(filename: string): T {
  const filePath = resolve(process.cwd(), 'data', filename);
  return JSON.parse(readFileSync(filePath, 'utf-8')) as T;
}

// ── MPs ──

export function getAllMPs(): MP[] {
  const raw = loadJSON<any[]>('mps.json');
  return raw.map(mp => ({
    ...mp,
    promises: typeof mp.promises === 'string' ? JSON.parse(mp.promises) : (mp.promises || []),
  }));
}

export function getMPBySlug(slug: string): MP | undefined {
  return getAllMPs().find(mp => mp.slug === slug);
}

export function getMPsByParty(party: string): MP[] {
  return getAllMPs().filter(mp => mp.party === party);
}

export function getMPsByProvince(province: string): MP[] {
  return getAllMPs().filter(mp => mp.province === province);
}

export function getFPTPMPs(): MP[] {
  return getAllMPs().filter(mp => mp.type === 'FPTP');
}

// ── Constitution ──

export function getAllParts(): ConstitutionPart[] {
  return loadJSON<ConstitutionPart[]>('constitution-parts.json');
}

export function getAllArticles(): ConstitutionArticle[] {
  return loadJSON<ConstitutionArticle[]>('constitution-articles.json');
}

export function getArticleBySlug(slug: string): ConstitutionArticle | undefined {
  return getAllArticles().find(a => a.slug === slug);
}

export function getArticlesByPart(partId: number): ConstitutionArticle[] {
  return getAllArticles().filter(a => a.part_id === partId);
}

// ── Promises ──

export function getAllPromises(): Promise[] {
  return loadJSON<Promise[]>('promises.json');
}

export function getPromiseBySlug(slug: string): Promise | undefined {
  return getAllPromises().find(p => p.slug === slug);
}

export function getPromisesByCategory(category: string): Promise[] {
  return getAllPromises().filter(p => p.category.toLowerCase() === category.toLowerCase());
}

export function getPromiseStats() {
  const all = getAllPromises();
  return {
    total: all.length,
    pending: all.filter(p => p.status === 'pending').length,
    progress: all.filter(p => p.status === 'progress').length,
    done: all.filter(p => p.status === 'done').length,
    failed: all.filter(p => p.status === 'failed').length,
    avgProgress: Math.round(all.reduce((sum, p) => sum + p.progress, 0) / all.length),
  };
}

// ── Stats ──

export function getSiteStats() {
  const mps = getAllMPs();
  const articles = getAllArticles();
  const promises = getAllPromises();

  const partyCounts: Record<string, number> = {};
  mps.forEach(mp => {
    partyCounts[mp.party] = (partyCounts[mp.party] || 0) + 1;
  });

  return {
    totalMPs: mps.length,
    fptpMPs: mps.filter(m => m.type === 'FPTP').length,
    prMPs: mps.filter(m => m.type === 'PR').length,
    totalArticles: articles.length,
    totalPromises: promises.length,
    partyCounts,
  };
}
