import { useEffect, useState } from 'react';

/** Reading progress bar shown at the top of articles. Share buttons were removed on request. */
export default function ShareRail(_props: { title?: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return (
    <div className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-transparent" aria-hidden>
      <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
    </div>
  );
}
