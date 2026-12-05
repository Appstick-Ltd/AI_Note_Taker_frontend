import { useEffect } from 'react';

const SELECTOR = 'button, [role="tab"], a.btn, .text-link';

const PRESS_X = 0.9;
const PRESS_Y = 0.82;
const REST = 1;

const STIFFNESS = 560;
const DAMPING = 21;
const MIN_HOLD = 120;

type Spring = {
  el: HTMLElement;
  x: number;
  vx: number;
  y: number;
  vy: number;
  targetX: number;
  targetY: number;
};

type Hold = { el: HTMLElement; at: number };

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function JellyPress() {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const springs = new Map<HTMLElement, Spring>();
    const holds = new Map<number, Hold>();
    const returnTimers = new Map<HTMLElement, number>();
    let frame = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - (lastTime || now)) / 1000, 1 / 30);
      lastTime = now;
      let running = false;

      springs.forEach((spring, el) => {
        const ax = STIFFNESS * (spring.targetX - spring.x) - DAMPING * spring.vx;
        const ay = STIFFNESS * (spring.targetY - spring.y) - DAMPING * spring.vy;

        spring.vx += ax * dt;
        spring.vy += ay * dt;
        spring.x += spring.vx * dt;
        spring.y += spring.vy * dt;

        const settledX =
          Math.abs(spring.vx) < 0.02 &&
          Math.abs(spring.targetX - spring.x) < 0.0015;
        const settledY =
          Math.abs(spring.vy) < 0.02 &&
          Math.abs(spring.targetY - spring.y) < 0.0015;

        if (settledX && settledY) {
          spring.x = spring.targetX;
          spring.y = spring.targetY;

          if (spring.targetX === REST && spring.targetY === REST) {
            el.style.scale = '';
            springs.delete(el);
            return;
          }
        } else {
          running = true;
        }

        el.style.scale = `${spring.x.toFixed(4)} ${spring.y.toFixed(4)}`;
      });

      if (running) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const setTarget = (el: HTMLElement, tx: number, ty: number) => {
      let spring = springs.get(el);
      if (!spring) {
        spring = { el, x: 1, vx: 0, y: 1, vy: 0, targetX: tx, targetY: ty };
        springs.set(el, spring);
      }
      spring.targetX = tx;
      spring.targetY = ty;
      wake();
    };

    const clearTimer = (el: HTMLElement) => {
      const timer = returnTimers.get(el);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        returnTimers.delete(el);
      }
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || prefersReducedMotion()) return;

      const el = (event.target as Element | null)?.closest<HTMLElement>(SELECTOR);
      if (!el) return;
      if (
        (el as HTMLButtonElement).disabled ||
        el.getAttribute('aria-disabled') === 'true'
      ) {
        return;
      }

      clearTimer(el);
      holds.set(event.pointerId, { el, at: performance.now() });
      setTarget(el, PRESS_X, PRESS_Y);
    };

    const onRelease = (event: PointerEvent) => {
      const hold = holds.get(event.pointerId);
      if (!hold) return;
      holds.delete(event.pointerId);

      const { el, at } = hold;
      const wait = Math.max(0, MIN_HOLD - (performance.now() - at));

      clearTimer(el);
      if (wait > 0) {
        const timer = window.setTimeout(() => {
          returnTimers.delete(el);
          setTarget(el, REST, REST);
        }, wait);
        returnTimers.set(el, timer);
      } else {
        setTarget(el, REST, REST);
      }
    };

    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', onRelease, true);
    document.addEventListener('pointercancel', onRelease, true);

    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', onRelease, true);
      document.removeEventListener('pointercancel', onRelease, true);
      if (frame) cancelAnimationFrame(frame);
      returnTimers.forEach((timer) => window.clearTimeout(timer));
      springs.forEach(({ el }) => {
        el.style.scale = '';
      });
      springs.clear();
      holds.clear();
      returnTimers.clear();
    };
  }, []);

  return null;
}
