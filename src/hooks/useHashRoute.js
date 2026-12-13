import { useEffect, useState } from 'react';

const read = () => location.hash.replace(/^#\/?/, '').split('?')[0];

/** Tiny hash router: #/schedule → 'schedule'. */
export function useHashRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
