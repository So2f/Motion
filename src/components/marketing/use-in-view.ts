import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen and the tab is visible: animations only run then. */
export function useInView(
  target: RefObject<HTMLElement | null>,
  threshold = 0.2,
) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!target.current) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold },
    );
    observer.observe(target.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [target, threshold]);

  return visible;
}
