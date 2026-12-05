import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Code2,
  ExternalLink,
  Github,
  Layers,
  ShoppingBag,
} from "lucide-react";
import { projects } from "@/data/projects";
import { Button } from "@/components/ui/button";
import { SectionHeader, ext } from "./ui";
import shopco from "@/assets/projects/shopco.jpg";
import maintainiq from "@/assets/projects/maintainiq.jpg";
import timenest from "@/assets/projects/timenest.jpg";
import applio from "@/assets/projects/applio.jpg";
import voido from "@/assets/projects/void.jpg";
import shopflow from "@/assets/projects/shopflow.jpg";
import campusConnect from "@/assets/projects/campus-connect.jpg";
import electroshop from "@/assets/projects/electroshop.jpg";
import portfolioShot from "@/assets/projects/moizdev-portfolio.jpg";
import firebite from "@/assets/projects/firebite.png";

const filters = ["All", "Full-Stack", "Frontend", "Backend"] as const;
const images: Record<string, string> = {
  FIREBITE: firebite,
  "SHOP.CO": shopco,
  MaintainIQ: maintainiq,
  TimeNest: timenest,
  APPLIO: applio,
  VOIDØ: voido,
  ShopFlow: shopflow,
  "Campus Connect": campusConnect,
  ElectroShop: electroshop,
  "React Portfolio App": portfolioShot,
};

type Project = (typeof projects)[number];

function ProjectCard({
  project,
  projectIndex,
  index,
  count,
  reduceMotion,
  pinned,
  progress,
}: {
  project: Project;
  projectIndex: number;
  index: number;
  count: number;
  reduceMotion: boolean;
  pinned: boolean;
  progress: MotionValue<number>;
}) {
  const projectNumber = String(projectIndex + 1).padStart(2, "0");
  const center = (index + 0.5) / count;
  const rotationY = useTransform(
    progress,
    [Math.max(0, center - 0.16), center, Math.min(1, center + 0.16)],
    [15, 0, -15],
  );
  const scale = useTransform(
    progress,
    [Math.max(0, center - 0.16), center, Math.min(1, center + 0.16)],
    [0.92, 1, 0.92],
  );
  const preview = images[project.title] ? (
    <img
      src={images[project.title]}
      alt={`${project.title} website screenshot`}
      loading="lazy"
      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
    />
  ) : (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="font-mono text-xs">PROJECT / {projectNumber}</span>
        {project.type === "Backend" ? (
          <Code2 size={24} />
        ) : project.subtitle.toLowerCase().includes("commerce") ||
          project.subtitle.includes("Store") ? (
          <ShoppingBag size={24} />
        ) : (
          <Layers size={24} />
        )}
      </div>
      <div>
        <p className="font-display text-3xl font-semibold text-foreground">{project.title}</p>
        <p className="mt-2 text-sm text-muted-foreground">{project.subtitle}</p>
      </div>
      <div className="h-px bg-primary/50" />
    </div>
  );

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 55, rotateX: 18, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : Math.min(index * 0.05, 0.18),
        ease: [0.16, 1, 0.3, 1],
      }}
      style={
        pinned
          ? { rotateY: rotationY, scale, transformPerspective: 1200 }
          : { transformPerspective: 1000 }
      }
      className={
        pinned ? "h-[min(78vh,820px)] w-[min(42vw,560px)] min-w-[320px] shrink-0" : "h-full"
      }
      role={pinned ? "listitem" : undefined}
    >
      <article
        className="project-card group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card"
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          event.currentTarget.style.setProperty("--tilt-x", `${y * -5}deg`);
          event.currentTarget.style.setProperty("--tilt-y", `${x * 6}deg`);
          event.currentTarget.style.setProperty("--glare-x", `${(x + 0.5) * 100}%`);
          event.currentTarget.style.setProperty("--glare-y", `${(y + 0.5) * 100}%`);
        }}
        onMouseLeave={(event) => {
          event.currentTarget.style.setProperty("--tilt-x", "0deg");
          event.currentTarget.style.setProperty("--tilt-y", "0deg");
          event.currentTarget.style.setProperty("--glare-x", "50%");
          event.currentTarget.style.setProperty("--glare-y", "50%");
        }}
      >
        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            PROJECT {projectNumber}
          </span>
          <span className="font-mono text-[10px] text-primary">{project.type}</span>
        </div>
        {project.url ? (
          <a
            href={project.url}
            {...ext}
            aria-label={`Open ${project.title}`}
            className="relative block aspect-[1.5] overflow-hidden border-b border-border bg-surface"
          >
            {preview}
            <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-md border border-border bg-background text-foreground">
              <ArrowUpRight size={18} />
            </span>
          </a>
        ) : (
          <div className="aspect-[1.5] overflow-hidden border-b border-border bg-surface">
            {preview}
          </div>
        )}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-xl font-semibold">{project.title}</h3>
          <p className="mb-3 mt-2 text-sm font-medium text-primary">{project.subtitle}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>
          <ul className="mb-6 mt-5 flex flex-wrap gap-2">
            {project.tech.map((technology) => (
              <li
                key={technology}
                className="rounded border border-border bg-surface px-2 py-1 font-mono text-[10px] text-muted-foreground"
              >
                {technology}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
            {project.url ? (
              <Button
                asChild
                variant="ghost"
                className="h-9 px-0 text-foreground hover:bg-transparent hover:text-primary"
              >
                <a href={project.url} {...ext}>
                  View project <ExternalLink size={15} />
                </a>
              </Button>
            ) : project.repo ? (
              <Button
                asChild
                variant="ghost"
                className="h-9 px-0 text-foreground hover:bg-transparent hover:text-primary"
              >
                <a href={project.repo} {...ext}>
                  <Github size={15} /> View source
                </a>
              </Button>
            ) : null}
            {project.url && project.repo && (
              <Button asChild variant="outline" size="icon">
                <a href={project.repo} {...ext} aria-label={`${project.title} source code`}>
                  <Github size={16} />
                </a>
              </Button>
            )}
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [showAll, setShowAll] = useState(false);
  const [scrubEnabled, setScrubEnabled] = useState(false);
  const [trackDistance, setTrackDistance] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  const reduceMotion = useReducedMotion();
  const scrubRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const filteredProjects = projects.filter(
    (project) => filter === "All" || project.type === filter,
  );
  const visibleProjects =
    filter === "All" && !showAll ? filteredProjects.slice(0, 4) : filteredProjects;
  const scrubProjects = filteredProjects;
  const { scrollYProgress } = useScroll({
    target: scrubRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.7 });
  const trackX = useTransform(smoothProgress, [0, 1], [0, -trackDistance]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setScrubEnabled(desktop.matches && !motionPreference.matches);
    update();
    desktop.addEventListener("change", update);
    motionPreference.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      motionPreference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!scrubEnabled) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => setTrackDistance(Math.max(0, track.scrollWidth - viewport.clientWidth));
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure, { passive: true });
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, [scrubEnabled, scrubProjects.length]);

  useMotionValueEvent(smoothProgress, "change", (progress) => {
    const step = Math.min(scrubProjects.length, Math.floor(progress * scrubProjects.length) + 1);
    setActiveStep((current) => (current === step ? current : step));
  });

  return (
    <section id="projects" className="border-t border-border py-20 md:py-28">
      <div className="container-site">
        <SectionHeader
          index="02"
          eyebrow="Selected work"
          title={
            <>
              Ideas turned into
              <br />
              working products.
            </>
          }
          intro="A collection of web applications, commerce experiences, and practical backend systems."
        />
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {filters.map((item) => (
            <Button
              key={item}
              variant={filter === item ? "default" : "outline"}
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
            >
              {item}
            </Button>
          ))}
        </div>

        {scrubEnabled ? (
          <div
            ref={scrubRef}
            className="relative left-1/2 h-[350vh] w-screen -translate-x-1/2"
            role="region"
            aria-label="Horizontally scrolling projects"
          >
            <div
              ref={viewportRef}
              className="sticky top-0 flex h-screen items-center overflow-hidden"
              style={{ perspective: "1200px" }}
            >
              <motion.div
                ref={trackRef}
                style={{ x: trackX }}
                className="flex h-full items-center gap-[clamp(1.25rem,3vw,3rem)] px-[max(1.5rem,9vw)]"
                role="list"
              >
                {scrubProjects.map((project, index) => (
                  <ProjectCard
                    key={project.title}
                    project={project}
                    projectIndex={projects.indexOf(project)}
                    index={index}
                    count={scrubProjects.length}
                    reduceMotion={Boolean(reduceMotion)}
                    pinned
                    progress={smoothProgress}
                  />
                ))}
              </motion.div>
              <div className="pointer-events-none absolute inset-x-0 bottom-8 flex items-center justify-between px-8 font-mono text-xs">
                <span aria-live="polite">
                  {String(activeStep).padStart(2, "0")} /{" "}
                  {String(scrubProjects.length).padStart(2, "0")}
                </span>
                <span className="text-muted-foreground">Scroll to explore</span>
              </div>
              <div className="pointer-events-none absolute inset-x-8 bottom-5 h-px bg-border">
                <motion.div
                  className="h-full origin-left bg-primary"
                  style={{ scaleX: smoothProgress }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.title}
                project={project}
                projectIndex={projects.indexOf(project)}
                index={index}
                count={visibleProjects.length}
                reduceMotion={Boolean(reduceMotion)}
                pinned={false}
                progress={smoothProgress}
              />
            ))}
          </div>
        )}

        {!scrubEnabled && filter === "All" && (
          <div className="mt-10 flex justify-center">
            <Button
              variant="outline"
              className="group gap-2"
              onClick={() => setShowAll((current) => !current)}
              aria-expanded={showAll}
            >
              {showAll ? (
                <>
                  Show fewer projects <ArrowUp size={16} />
                </>
              ) : (
                <>
                  View all projects ({projects.length})
                  <ArrowDown
                    className="transition-transform duration-300 group-hover:translate-y-0.5"
                    size={16}
                  />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
