import { Request, Response } from 'express';
import { prisma } from '../models/prisma';

const BASE_URL = 'https://fscholars.online';

function urlEntry(loc: string, lastmod?: Date | null, changefreq = 'weekly', priority = '0.7') {
  const lastmodTag = lastmod ? `    <lastmod>${lastmod.toISOString().split('T')[0]}</lastmod>\n` : '';
  return `  <url>\n    <loc>${loc}</loc>\n${lastmodTag}    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
}

export const sitemapController = {
  get: async (_req: Request, res: Response) => {
    try {
      // Only published opportunities (archived and draft ones stay out of Google)
      const opportunities = await prisma.opportunity.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
      });

      let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

      // Pages that exist on the website
      xml += urlEntry(`${BASE_URL}/`, null, 'daily', '1.0');
      xml += urlEntry(`${BASE_URL}/opportunities`, null, 'daily', '0.9');
      xml += urlEntry(`${BASE_URL}/about`, null, 'monthly', '0.5');
      xml += urlEntry(`${BASE_URL}/contact`, null, 'monthly', '0.5');
      xml += urlEntry(`${BASE_URL}/privacy`, null, 'yearly', '0.3');
      xml += urlEntry(`${BASE_URL}/terms`, null, 'yearly', '0.3');

      // One page per published opportunity
      opportunities.forEach((o) => {
        xml += urlEntry(`${BASE_URL}/opportunities/${o.id}`, o.updatedAt, 'weekly', '0.8');
      });

      xml += `</urlset>`;

      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(xml);
    } catch (error) {
      console.error('SITEMAP ERROR:', error);
      res.status(500).send('Error generating sitemap');
    }
  },
};