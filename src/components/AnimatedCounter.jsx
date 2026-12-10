import { useState, useEffect, useRef } from "react";

// Counts from 0 to target when scrolled into view — but renders the FINAL
// value on first paint, so search engines (and anyone screenshotting the
// page) always see the right numbers instead of a mid-count snapshot.
// Stats that are already visible on load keep their final value; stats
// below the fold still get the count-up animation when scrolled to.
export const AnimatedCounter = ({ target, suffix = "+", duration = 2000 }) => {
  const numTarget = Number(target) || 0;
  const [count,     setCount]     = useState(numTarget);
  const [started,   setStarted]   = useState(false);
  const ref         = useRef(null);
  const visibleOnLoad = useRef(null);

  // Keep the first-paint value in sync while the animation hasn't run
  // (stats arrive async from the API).
  useEffect(() => {
    if (!started) setCount(numTarget);
  }, [numTarget, started]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visibleOnLoad.current === null) {
      const r = el.getBoundingClientRect();
      visibleOnLoad.current = r.top < window.innerHeight && r.bottom > 0;
    }
    // Use IntersectionObserver to detect when visible on screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          // Only restart from 0 for below-fold stats.
          if (!visibleOnLoad.current) setCount(0);
        }
      },
      { threshold: 0.3 } // triggers when 30% of element is visible
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    if (numTarget === 0) { setCount(0); return; }
    // If the count is already at or above the target, snap to the final
    // value instead of bailing out: the target can DROP when the live
    // stats arrive (fallback 50 -> DB 24), and leaving the stale count
    // up shows e.g. "50/7" for a 24/7 stat. Snapping keeps the number
    // correct; a lower count still gets the count-up animation below.
    if (count >= numTarget) { setCount(numTarget); return; }

    const steps    = 60;
    const interval = duration / steps;
    let   current  = 0;

    const timer = setInterval(() => {
      current += numTarget / steps;
      if (current >= numTarget) {
        setCount(numTarget);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, interval);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, numTarget, duration]);

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  );
};
