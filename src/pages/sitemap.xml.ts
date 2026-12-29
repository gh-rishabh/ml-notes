/** Tells search engines about every page. */
import type { APIRoute } from 'astro';
import { drawingBoards } from '@/lib/drawing-boards';
import { getAllNoteParts } from '@/lib/notes';
import { sitePath } from '@/lib/site-path';

export const GET: APIRoute = async ({ site }) => {
  const pages = [
    sitePath('/'),
    sitePath('topics/'),
    sitePath('what-changed/'),
    ...(await getAllNoteParts()).map((part) => part.url),
    ...drawingBoards.map((board) => board.url),
  ];
  const urls = pages.map((page) => `  <url><loc>${new URL(page, site).href}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
