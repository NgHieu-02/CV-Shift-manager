// Scroll reveal (project rule 3): the element fades/slides in when it enters the viewport.
// It animates once, on mount, so re-renders never replay the animation.
import { useEffect, useRef, useState } from 'react';

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Reveal({ as: Tag = 'div', className = '', delay = 0, style, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || reduceMotion()) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal${shown ? ' in' : ''}${className ? ' ' + className : ''}`}
      style={{ ...style, '--d': `${Math.min(delay, 8) * 60}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
