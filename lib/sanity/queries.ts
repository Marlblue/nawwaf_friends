import type { QueryParams } from "next-sanity";
import { cache } from "react";
import { sanityClient } from "./client";
import { sanityConfigured } from "./env";
import type { Article, ArticleCard } from "./types";

/**
 * Tag cache semua data artikel. app/api/revalidate memanggil revalidateTag dengan tag ini saat
 * Sanity mengirim webhook publish, jadi artikel baru langsung tampil. `revalidate` 60 detik di
 * tiap halaman tetap jadi cadangan kalau webhook gagal.
 */
export const ARTICLE_TAG = "article";

async function fetchArticles<T>(query: string, params: QueryParams, fallback: T): Promise<T> {
  if (!sanityConfigured) return fallback;
  return sanityClient.fetch<T>(query, params, { next: { tags: [ARTICLE_TAG] } });
}

/**
 * Daftar slug dan isi artikel dibaca langsung dari API, bukan CDN Sanity. CDN bisa masih memberi
 * data lama beberapa saat sesudah publish; kalau itu yang terbaca tepat sesudah webhook membuang
 * cache, artikel baru 404 (kejadian di kalih-signature, 28 Desember 2026). Daftar kartu tetap
 * lewat CDN: telat sebentar di sana tidak membuat halaman hilang.
 */
const directClient = sanityClient.withConfig({ useCdn: false });

async function fetchDirect<T>(query: string, params: QueryParams, fallback: T): Promise<T> {
  if (!sanityConfigured) return fallback;
  return directClient.fetch<T>(query, params, { next: { tags: [ARTICLE_TAG], revalidate: 60 } });
}

// Tanggal terbit: publishedAt kalau diisi editor, kalau tidak tanggal dokumen dibuat.
const PUBLISHED_AT = `coalesce(publishedAt, _createdAt)`;
const ORDER = `| order(${PUBLISHED_AT} desc)`;
const FILTER = `_type == "article" && defined(slug.current)`;

const CARD_FIELDS = `
  _id,
  "slug": slug.current,
  title,
  category,
  excerpt,
  coverImage,
  "publishedAt": ${PUBLISHED_AT},
  "featured": featured == true
`;

// Dibungkus cache() karena generateMetadata dan halaman memanggil query yang sama dalam satu
// render, dan client Sanity tidak men-dedupe permintaan sendiri.
export const getArticles = cache(async (): Promise<ArticleCard[]> =>
  fetchArticles(`*[${FILTER}] ${ORDER} {${CARD_FIELDS}}`, {}, []),
);

export const getLatestArticles = cache(async (limit: number): Promise<ArticleCard[]> =>
  fetchArticles(`*[${FILTER}] ${ORDER} [0...$limit] {${CARD_FIELDS}}`, { limit }, []),
);

export const getArticleBySlug = cache(async (slug: string): Promise<Article | null> => {
  // Slug karangan berhenti di daftar yang ter-cache, supaya /artikel/<acak> tidak bisa dipakai
  // menghabiskan jatah API Sanity (tanpa CDN, jatahnya jauh lebih kecil).
  if (!(await getAllArticleSlugs()).includes(slug)) return null;
  return fetchDirect(`*[${FILTER} && slug.current == $slug][0] {${CARD_FIELDS}, content, seo, "updatedAt": _updatedAt}`, { slug }, null);
});

export const getOtherArticles = cache(async (excludeSlug: string, limit: number): Promise<ArticleCard[]> =>
  fetchArticles(`*[${FILTER} && slug.current != $excludeSlug] ${ORDER} [0...$limit] {${CARD_FIELDS}}`, { excludeSlug, limit }, []),
);

export const getAllArticleSlugs = cache(async (): Promise<string[]> =>
  fetchDirect(`*[${FILTER}].slug.current`, {}, []),
);

/** Slug + tanggal revisi terakhir untuk app/sitemap.ts. */
export const getArticleSitemapEntries = cache(async (): Promise<{ slug: string; updatedAt: string }[]> =>
  fetchArticles(`*[${FILTER}]{ "slug": slug.current, "updatedAt": _updatedAt }`, {}, []),
);
