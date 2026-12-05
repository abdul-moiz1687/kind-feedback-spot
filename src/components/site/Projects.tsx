import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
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

const slideVariants = {
  enter: (custom: { direction: number; reduceMotion: boolean }) => ({
    opacity: custom.reduceMotion ? 1 : 0,
    x: custom.reduceMotion ? 0 : custom.direction * 80,
    rotateY: custom.reduceMotion ? 0 : custom.direction * -12,
    scale: custom.reduceMotion ? 1 : 0.96,
  }),
  center: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
  exit: (custom: { direction: number; reduceMotion: boolean }) => ({
    opacity: custom.reduceMotion ? 1 : 0,
    x: custom.reduceMotion ? 0 : custom.direction * -80,
    rotateY: custom.reduceMotion ? 0 : custom.direction * 12,
    scale: custom.reduceMotion ? 1 : 0.96,
  }),
};

function ProjectCard({
  project,
  projectIndex,
  reduceMotion,
}: {
  project: Project;
  projectIndex: number;
  reduceMotion: boolean;
}) {
  const projectNumber = String(projectIndex + 1).padStart(2, "0");
  const preview = images[project.title] ? (
    <img
      src={images[project.title]}
      alt={`${project.title} website screenshot`}
      className={`h-full w-full object-cover object-top ${
        reduceMotion ? "" : "transition-transform duration-500 group-hover:scale-[1.02]"
      }`}
    />
  ) : (
    <div className="flex h-full flex-col justify-between p-6 md:p-10">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="font-mono text-xs">PROJECT / {projectNumber}</span>
        {project.type === "Backend" ? (
          <Code2 size={28} />
        ) : project.subtitle.toLowerCase().includes("commerce") ||
          project.subtitle.includes("Store") ? (
          <ShoppingBag size={28} />
        ) : (
          <Layers size={28} />
        )}
      </div>
      <div>
        <p className="font-display text-3xl font-semibold text-foreground md:text-5xl">
          {project.title}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{project.subtitle}</p>
      </div>
      <div className="h-px bg-primary/50" />
    </div>
  );

  return (
    <article
      className="project-card group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card"
      onMouseMove={(event) => {
        if (reduceMotion) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        event.currentTarget.style.setProperty("--tilt-x", `${y * -4}deg`);
        event.currentTarget.style.setProperty("--tilt-y", `${x * 5}deg`);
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
        <span className="font-mono text-[10px] text-muted-foreground">PROJECT {projectNumber}</span>
        <span className="font-mono text-[10px] text-primary">{project.type}</span>
      </div>

      {project.url ? (
        <a
          href={project.url}
          {...ext}
          aria-label={`Open ${project.title} live preview`}
          className="relative m-3 block aspect-[16/10] overflow-hidden rounded-md border border-border bg-surface md:m-5"
        >
          {preview}
          <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-md border border-border bg-background/90 text-foreground">
            <ArrowUpRight size={19} />
          </span>
        </a>
      ) : (
        <div className="m-3 aspect-[16/10] overflow-hidden rounded-md border border-border bg-surface md:m-5">
          {preview}
        </div>
      )}

      <div className="flex flex-1 flex-col px-5 pb-5 md:px-8 md:pb-7">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div>
            <h3 className="text-2xl font-semibold md:text-3xl">{project.title}</h3>
            <p className="mt-2 font-medium text-primary">{project.subtitle}</p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
              {project.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.url && (
              <Button asChild className="gap-2">
                <a href={project.url} {...ext}>
                  Live preview <ExternalLink size={16} />
                </a>
              </Button>
            )}
            {project.repo && (
              <Button asChild variant="outline" className="gap-2">
                <a href={project.repo} {...ext}>
                  <Github size={16} /> GitHub
                </a>
              </Button>
            )}
          </div>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
          {project.tech.map((technology) => (
            <li
              key={technology}
              className="rounded border border-border bg-surface px-2 py-1 font-mono text-[10px] text-muted-foreground"
            >
              {technology}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = Boolean(useReducedMotion());
  const filteredProjects = projects.filter(
    (project) => filter === "All" || project.type === filter,
  );
  const activeProject = filteredProjects[currentIndex];

  const navigate = (nextDirection: -1 | 1) => {
    setDirection(nextDirection);
    setCurrentIndex(
      (index) => (index + nextDirection + filteredProjects.length) % filteredProjects.length,
    );
  };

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
              onClick={() => {
                setFilter(item);
                setCurrentIndex(0);
                setDirection(1);
              }}
              aria-pressed={filter === item}
            >
              {item}
            </Button>
          ))}
        </div>

        <div
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 md:gap-6"
          role="region"
          aria-label="Project slider"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              navigate(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              navigate(1);
            }
          }}
        >
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-full md:h-12 md:w-12"
            onClick={() => navigate(-1)}
            aria-label="Previous project"
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
          </Button>

          <div className="min-w-0" style={{ perspective: 1200 }}>
            <AnimatePresence mode="wait" custom={{ direction, reduceMotion }} initial={false}>
              {activeProject && (
                <motion.div
                  key={activeProject.title}
                  custom={{ direction, reduceMotion }}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeOut" }}
                  style={{ transformPerspective: 1200 }}
                >
                  <ProjectCard
                    project={activeProject}
                    projectIndex={projects.indexOf(activeProject)}
                    reduceMotion={reduceMotion}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-full md:h-12 md:w-12"
            onClick={() => navigate(1)}
            aria-label="Next project"
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
          </Button>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4">
          <div
            className="flex max-w-full flex-wrap justify-center gap-2"
            aria-label="Choose project"
          >
            {filteredProjects.map((project, index) => (
              <button
                key={project.title}
                type="button"
                onClick={() => {
                  setDirection(index > currentIndex ? 1 : -1);
                  setCurrentIndex(index);
                }}
                aria-label={`Show project ${index + 1}: ${project.title}`}
                aria-current={index === currentIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? "w-7 bg-primary"
                    : "w-2 bg-border-strong hover:bg-primary/60"
                }`}
              />
            ))}
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {String(currentIndex + 1).padStart(2, "0")} /{" "}
            {String(filteredProjects.length).padStart(2, "0")}
          </p>
        </div>
      </div>
    </section>
  );
}
