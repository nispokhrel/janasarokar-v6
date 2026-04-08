import { getAllMPs, getAllArticles, getAllPromises, getAllParts } from "@/lib/data";

const BASE_URL = "https://janasarokar.com";

export default function sitemap() {
  const mps = getAllMPs();
  const articles = getAllArticles();
  const promises = getAllPromises();

  const staticPages = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "daily" as const, priority: 1.0 },
    { url: `${BASE_URL}/parliament`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${BASE_URL}/constitution`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.9 },
    { url: `${BASE_URL}/promises`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${BASE_URL}/news`, lastModified: new Date(), changeFrequency: "hourly" as const, priority: 0.8 },
    { url: `${BASE_URL}/forum`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.7 },
  ];

  const mpPages = mps.map((mp) => ({
    url: `${BASE_URL}/mp/${mp.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: mp.is_key ? 0.85 : 0.7,
  }));

  const articlePages = articles.map((a) => ({
    url: `${BASE_URL}/constitution/${a.part_id}/${a.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  const promisePages = promises.map((p) => ({
    url: `${BASE_URL}/promises/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...mpPages, ...articlePages, ...promisePages];
}
