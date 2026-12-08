import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Sends the visitor to the top of the page every time they open a new page
// (for example when they click Terms or Contact in the footer).
// If the link has a #section in it, it scrolls to that section instead.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname, hash]);

  return null;
}