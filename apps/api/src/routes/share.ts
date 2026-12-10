import { Router, Request, Response } from 'express';
import { prisma } from '../models/prisma';

/*
  Link previews for WhatsApp, Facebook, X (Twitter), LinkedIn, Telegram and similar apps.

  These apps read a page's raw HTML and never run JavaScript, so they cannot see
  the title and picture that our React site sets. Vercel sends ONLY those apps
  to this route (see vercel.json), and this route answers with a small page that
  carries the opportunity's real title, description and cover image.
  Normal visitors never see this page.
*/

const SITE = 'https://fscholars.online';
const DEFAULT_IMAGE = `${SITE}/og-image.png`;
const DEFAULT_TITLE = 'Future Scholars | Scholarships, Jobs & Opportunities for Students';
const DEFAULT_DESC =
  'Find scholarships, admissions, internships and jobs worldwide, with clear guides and application support.';

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const plain = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Cloudinary can resize for us: 1200x630 with the whole flyer visible on a dark background
const previewImage = (url?: string | null) => {
  if (!url || !/^https?:\/\//.test(url)) return DEFAULT_IMAGE;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    return url.replace('/image/upload/', '/image/upload/c_pad,w_1200,h_630,b_rgb:0f172a,f_jpg,q_auto/');
  }
  return url;
};

const page = (opts: { title: string; description: string; image: string; url: string }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}">
<link rel="canonical" href="${esc(opts.url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Future Scholars">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.description)}">
<meta property="og:url" content="${esc(opts.url)}">
<meta property="og:image" content="${esc(opts.image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(opts.title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<meta name="twitter:image" content="${esc(opts.image)}">
</head>
<body>
<h1>${esc(opts.title)}</h1>
<p>${esc(opts.description)}</p>
<p><a href="${esc(opts.url)}">Open on Future Scholars</a></p>
</body>
</html>`;

const router = Router();

router.get('/opportunities/:id', async (req: Request, res: Response) => {
  res.type('html');
  try {
    const opp = await prisma.opportunity.findUnique({
      where: { id: req.params.id },
      select: { id: true, title: true, organization: true, country: true, deadline: true, description: true, coverImage: true, status: true },
    });

    if (!opp || opp.status !== 'PUBLISHED') {
      return res.status(404).send(page({ title: DEFAULT_TITLE, description: DEFAULT_DESC, image: DEFAULT_IMAGE, url: SITE }));
    }

    const parts: string[] = [];
    if (opp.organization) parts.push(opp.organization);
    if (opp.country) parts.push(opp.country);
    if (opp.deadline) {
      parts.push(`Deadline: ${new Date(opp.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`);
    }
    const intro = parts.length ? `${parts.join(' | ')}. ` : '';
    const description = `${intro}${plain(opp.description || '')}`.slice(0, 200).trim();

    res.set('Cache-Control', 'public, max-age=300');
    res.send(
      page({
        title: opp.title.slice(0, 100),
        description: description || DEFAULT_DESC,
        image: previewImage(opp.coverImage),
        url: `${SITE}/opportunities/${opp.id}`,
      })
    );
  } catch (error) {
    console.error('SHARE PAGE ERROR:', error);
    res.status(500).send(page({ title: DEFAULT_TITLE, description: DEFAULT_DESC, image: DEFAULT_IMAGE, url: SITE }));
  }
});

export default router;