import { useEffect } from 'react';

const SITE = 'https://fscholars.online';
const DEFAULT_IMAGE = `${SITE}/og-image.png`;
const DEFAULT_TITLE = 'Future Scholars | Scholarships, Jobs & Opportunities for Students';
const DEFAULT_DESC =
  'Future Scholars helps students and young professionals find scholarships, admissions, internships, jobs, grants and fellowships worldwide, with clear guides and application support. Based in Kigali, Rwanda.';

type Props = {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

// Sets the page title, description, preview image and canonical link for the page being shown.
export default function Seo({ title, description, path, image, noindex }: Props) {
  useEffect(() => {
    const fullTitle = title.includes('Future Scholars') ? title : `${title} | Future Scholars`;
    const url = `${SITE}${path ?? window.location.pathname}`;
    const desc = (description || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    const img = image && image.startsWith('http') ? image : DEFAULT_IMAGE;

    document.title = fullTitle;

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    if (desc) setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    if (desc) setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', fullTitle);
    if (desc) setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', img);
  }, [title, description, path, image, noindex]);

  // when leaving a page that used Seo, go back to the site defaults
  useEffect(() => {
    return () => {
      document.title = DEFAULT_TITLE;
      document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE}/`);
      setMeta('name', 'description', DEFAULT_DESC);
      setMeta('name', 'robots', 'index, follow');
      setMeta('property', 'og:title', DEFAULT_TITLE);
      setMeta('property', 'og:description', DEFAULT_DESC);
      setMeta('property', 'og:url', `${SITE}/`);
      setMeta('property', 'og:image', DEFAULT_IMAGE);
      setMeta('name', 'twitter:title', DEFAULT_TITLE);
      setMeta('name', 'twitter:description', DEFAULT_DESC);
      setMeta('name', 'twitter:image', DEFAULT_IMAGE);
    };
  }, []);

  return null;
}