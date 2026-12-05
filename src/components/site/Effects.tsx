import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useScroll, useSpring } from "motion/react";

const PARTICLE_COUNT = 280;
const MAX_DEPTH = 1500;
const BASE_SPEED = 1.5;

type TunnelParticle = {
  x: number;
  y: number;
  z: number;
  previousZ: number;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** Canvas-based warp tunnel that remains behind content without capturing interactions. */
export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frameId = 0;
    let previousFrameTime = 0;
    let scrollY = window.scrollY;
    let speed = reduce ? 0.4 : BASE_SPEED;
    let warpBoost = 0;
    let pointerX = 0;
    let pointerY = 0;
    let centerX = 0;
    let centerY = 0;
    let primaryColor =
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#7c3aed";
    let particles: TunnelParticle[] = [];
    let rings = [280, 560, 840, 1120, 1400];

    const positionAtDepth = (z: number) => ({
      x: randomBetween((-width * z) / height, (width * z) / height),
      y: randomBetween(-z, z),
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      centerX = width / 2;
      centerY = height / 2;
      particles = Array.from({ length: PARTICLE_COUNT }, () => {
        const z = randomBetween(1, MAX_DEPTH);
        const position = positionAtDepth(z);
        return { ...position, z, previousZ: z };
      });
    };

    const onScroll = () => {
      const nextScrollY = window.scrollY;
      const delta = nextScrollY - scrollY;
      scrollY = nextScrollY;
      if (!reduce && delta > 0) {
        warpBoost = Math.min(22, warpBoost + delta * 0.22);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / Math.max(width, 1) - 0.5;
      pointerY = event.clientY / Math.max(height, 1) - 0.5;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      } else if (!frameId) {
        previousFrameTime = 0;
        frameId = requestAnimationFrame(draw);
      }
    };

    const project = (x: number, y: number, z: number) => ({
      x: centerX + (x / z) * height * 0.8,
      y: centerY + (y / z) * height * 0.8,
    });

    const draw = (time: number) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }
      const elapsed = previousFrameTime ? Math.min((time - previousFrameTime) / 16.67, 2) : 1;
      previousFrameTime = time;
      const baseSpeed = reduce ? 0.4 : BASE_SPEED;
      if (reduce) warpBoost = 0;
      else warpBoost *= Math.pow(0.94, elapsed);
      const targetSpeed = baseSpeed + warpBoost;
      speed += (targetSpeed - speed) * Math.min(1, 0.09 * elapsed);

      const desiredCenterX = width / 2 + (reduce ? 0 : pointerX * width * 0.035);
      const desiredCenterY = height / 2 + (reduce ? 0 : pointerY * height * 0.035);
      centerX += (desiredCenterX - centerX) * 0.06;
      centerY += (desiredCenterY - centerY) * 0.06;

      context.clearRect(0, 0, width, height);
      context.lineCap = "round";

      for (const ring of rings) {
        const radius = height * 0.62;
        const projectedRadius = (radius / ring) * height * 0.8;
        if (projectedRadius > Math.max(width, height) * 1.6) continue;
        context.beginPath();
        for (let point = 0; point <= 64; point += 1) {
          const angle = (point / 64) * Math.PI * 2;
          const projected = project(Math.cos(angle) * radius, Math.sin(angle) * radius, ring);
          if (point === 0) context.moveTo(projected.x, projected.y);
          else context.lineTo(projected.x, projected.y);
        }
        context.strokeStyle = primaryColor;
        context.globalAlpha = Math.min(0.2, 0.06 + (170 / ring) * 0.12);
        context.lineWidth = 1;
        context.shadowBlur = 12;
        context.shadowColor = primaryColor;
        context.stroke();
        context.globalAlpha = 1;
      }
      context.shadowBlur = 0;

      for (const particle of particles) {
        particle.previousZ = particle.z;
        particle.z -= speed * elapsed;
        if (particle.z <= 1) {
          particle.z = MAX_DEPTH;
          const position = positionAtDepth(particle.z);
          particle.x = position.x;
          particle.y = position.y;
          particle.previousZ = particle.z;
          continue;
        }

        const point = project(particle.x, particle.y, particle.z);
        if (point.x < -24 || point.x > width + 24 || point.y < -24 || point.y > height + 24)
          continue;
        const radius = Math.min(6, Math.max(0.45, 480 / particle.z));
        const closeness = 1 - particle.z / MAX_DEPTH;
        const previousPoint = project(particle.x, particle.y, particle.previousZ);

        if (!reduce && speed > 3 && particle.previousZ > particle.z) {
          context.beginPath();
          context.moveTo(previousPoint.x, previousPoint.y);
          context.lineTo(point.x, point.y);
          context.strokeStyle = primaryColor;
          context.globalAlpha = Math.min(0.85, 0.12 + closeness * 0.7);
          context.lineWidth = Math.max(0.7, radius * 0.7);
          context.shadowBlur = radius * 5;
          context.shadowColor = primaryColor;
          context.stroke();
        }

        context.beginPath();
        context.arc(point.x, point.y, radius, 0, Math.PI * 2);
        context.fillStyle = primaryColor;
        context.globalAlpha = 0.18 + closeness * 0.78;
        context.shadowBlur = radius * (2 + closeness * 3);
        context.shadowColor = primaryColor;
        context.fill();
      }
      context.globalAlpha = 1;
      context.shadowBlur = 0;

      rings = rings.map((z) => {
        const nextZ = z - speed * elapsed;
        return nextZ <= 80 ? nextZ + MAX_DEPTH : nextZ;
      });
      frameId = requestAnimationFrame(draw);
    };

    const themeObserver = new MutationObserver(() => {
      primaryColor =
        getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() ||
        primaryColor;
    });

    resize();
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduce]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        data-animated-background
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-primary"
        style={{ scaleX: reduce ? scrollYProgress : progress }}
      />
    </>
  );
}

/** Dot + trailing ring that follows the mouse, and the finger on touch screens. */
export function CursorFollower() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 220, damping: 24, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 220, damping: 24, mass: 0.6 });

  useEffect(() => {
    setEnabled(true);
    const isTarget = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("a, button, [role='button'], input, textarea, select");
    const move = (e: MouseEvent) => { x.set(e.clientX); y.set(e.clientY); setVisible(true); setHover(isTarget(e.target)); };
    let hideTimer = 0;
    const touch = (e: TouchEvent) => {
      const t = e.touches[0]; if (!t) return;
      x.set(t.clientX); y.set(t.clientY); setVisible(true); setHover(isTarget(e.target));
      window.clearTimeout(hideTimer);
    };
    const touchEnd = () => { hideTimer = window.setTimeout(() => setVisible(false), 900); };
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", touchEnd);
      window.clearTimeout(hideTimer);
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60] rounded-full border border-primary"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{ width: hover ? 52 : 34, height: hover ? 52 : 34, opacity: visible ? (hover ? 0.9 : 0.6) : 0 }}
        transition={{ duration: 0.2 }} />
      <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60] h-1.5 w-1.5 rounded-full bg-primary"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }} animate={{ opacity: visible ? 1 : 0 }} />
    </>
  );
}
