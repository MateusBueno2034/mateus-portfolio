import { emitSceneFocus } from "../lib/sceneEvents";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Award } from "lucide-react";

import { courses } from "../lib/courses";

export function Courses() {
  const [showAll, setShowAll] = useState(false);
  const visibleCourses = showAll ? courses : courses.slice(0, 5);
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="cursos"
      aria-labelledby="courses-heading"
      className="section-space-compact relative px-6 lg:px-10"
    >
      <div className="site-container">
        <header className="chapter-header grid gap-6 border-b border-[var(--border)] pb-10 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.62fr)] md:items-end md:gap-16">
          <div>
            <p className="eyebrow mb-5">Formação complementar</p>
            <h2
              id="courses-heading"
              className="max-w-3xl text-3xl leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
            >
              Formação contínua e aprimoramento.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[var(--text-secondary)] md:justify-self-end">
            Cursos e trilhas do meu percurso de estudos. Status de conclusão e credenciais ainda por informar.
          </p>

        </header>

        <ol id="course-list" className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {visibleCourses.map((course, index) => (
            <motion.li
              key={course.title}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.58,
                delay: prefersReducedMotion ? 0 : index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              onPointerEnter={() =>
                emitSceneFocus("cursos", `course:${index}`)
              }
              onFocusCapture={() =>
                emitSceneFocus("cursos", `course:${index}`)
              }
              onPointerLeave={() =>
                emitSceneFocus("cursos", "")
              }
              className="course-depth-row grid gap-3 py-6 sm:grid-cols-[4rem_minmax(0,1fr)_minmax(10rem,0.8fr)] sm:items-center sm:gap-7 lg:gap-12"
            >
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {(index + 1).toString().padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg tracking-tight text-[var(--text-primary)] sm:text-xl">
                  {course.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                  {course.org}
                </p>
              </div>
              <div className="grid min-w-0 grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-3 sm:justify-self-stretch">
                <Award
                  size={14}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {course.tag}
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--text-secondary)]">
                    {course.desc}
                  </p>
                  {course.credentialUrl && <a className="focus-state inline-flex min-h-11 items-center text-sm underline" href={course.credentialUrl}>Ver credencial</a>}
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
        <button type="button" aria-controls="course-list" aria-expanded={showAll} className="focus-state course-list-toggle" onClick={(event) => {
          const button = event.currentTarget;
          setShowAll(!showAll);
          if (showAll) requestAnimationFrame(() => button.scrollIntoView({ block: "nearest", behavior: "instant" }));
        }}>
          {showAll ? "Mostrar menos" : `Ver todos os ${courses.length} cursos e trilhas`}
        </button>
      </div>
    </section>
  );
}
