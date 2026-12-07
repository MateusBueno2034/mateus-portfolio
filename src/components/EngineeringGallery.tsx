import { ArrowUpRight, Download, ExternalLink, Github, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAchievements } from "../lib/achievements";
import { useAudio } from "../lib/audio";
import { engineeringAreas, engineeringProjects, type EngineeringArea, type EngineeringProject, type ProjectFigure } from "../lib/engineeringProjects";
import { projectAnchor, projectImage } from "../lib/projects";

type Filter = "all" | EngineeringArea;

function projectAtHash() {
  return engineeringProjects.find(project => "#" + projectAnchor(project.id) === window.location.hash);
}

const matches = (project: EngineeringProject, filter: Filter) => filter === "all" || project.areas.includes(filter);

export function EngineeringGallery({ onFocusProject }: { onFocusProject: (id: string) => void }) {
  const gallery = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<EngineeringProject | null>(null);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const { play } = useAudio();
  const { unlock } = useAchievements();

  useEffect(() => {
    const section = gallery.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setShowThumbnails(true);
      return;
    }
    // Native lazy loading can fetch the cards while the opening still covers the page.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setShowThumbnails(true);
      observer.disconnect();
    }, { rootMargin: "400px 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const revealTarget = () => {
      cancelAnimationFrame(frame);
      const project = projectAtHash();
      if (!project) return;
      const card = document.getElementById(projectAnchor(project.id));
      if (!card) return;
      onFocusProject(project.id);
      if (card.hidden) {
        setFilter("all");
        frame = requestAnimationFrame(() => {
          card.focus({ preventScroll: true });
          card.scrollIntoView({ behavior: "instant", block: "start" });
        });
      }
    };
    revealTarget();
    window.addEventListener("hashchange", revealTarget);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", revealTarget);
    };
  }, [onFocusProject]);

  const changeFilter = (next: Filter) => {
    const current = projectAtHash();
    if (current && !matches(current, next)) {
      window.history.replaceState(window.history.state, "", "#engenharia-de-software");
    }
    setFilter(next);
  };

  const show = (project: EngineeringProject) => {
    onFocusProject(project.id);
    setActive(project);
    play("project_reveal");
    unlock("project-explorer");
  };

  return (
    <section id="engenharia-de-software" aria-labelledby="engineering-heading" className="engineering-gallery" ref={gallery}>
      <header className="engineering-heading">
        <div>
          <h3 id="engineering-heading">Ferramentas e Engenharia de Software</h3>
          <p>Projetos de automação, redes, desktop, back-end e dados.</p>
        </div>
        <label>
          Filtrar por área
          <select className="focus-state" value={filter} onChange={event => changeFilter(event.target.value as Filter)}>
            <option value="all">Todas as áreas</option>
            {Object.entries(engineeringAreas).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </header>
      <p className="sr-only" role="status">{engineeringProjects.filter(project => matches(project, filter)).length} projetos encontrados</p>
      <div className="engineering-grid">
        {engineeringProjects.map(project => (
          <article key={project.id} id={projectAnchor(project.id)} tabIndex={-1}
            hidden={!matches(project, filter)} className="engineering-card"
            aria-labelledby={`${project.id}-gallery-title`}
            onPointerEnter={() => onFocusProject(project.id)} onFocusCapture={() => onFocusProject(project.id)}>
            <div className="engineering-thumbnail">
              {showThumbnails && (
                <img src={projectImage(project)} width={project.capture.width} height={project.capture.height}
                  alt={project.previewAlt} loading="lazy" decoding="async" />
              )}
            </div>
            <div className="engineering-card-copy">
              <p className="engineering-category">{project.type}</p>
              <h4 id={`${project.id}-gallery-title`}>{project.name}</h4>
              <p>{project.summary}</p>
              <button type="button" className="focus-state" aria-haspopup="dialog" data-audio-hover onClick={() => show(project)}>
                Ver detalhes<span className="sr-only"> de {project.name}</span> <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
      {active && <ProjectDetails project={active} onClose={() => {
        setActive(null);
        play("dismiss");
      }} />}
    </section>
  );
}

function ProjectDetails({ project, onClose }: { project: EngineeringProject; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    title.current?.focus();
  }, []);

  const results = (
    <div className="engineering-results">
      <h4>Resultados documentados</h4>
      {project.metrics && <dl className="engineering-metrics">{project.metrics.map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}</dl>}
      <p>{project.results}</p>
    </div>
  );

  return (
    <dialog ref={dialog} className="engineering-dialog" aria-labelledby="engineering-dialog-title" onClose={onClose}>
      <header className="engineering-dialog-heading">
        <div>
          <p className="engineering-category">{project.type}</p>
          <h3 ref={title} id="engineering-dialog-title" tabIndex={-1}>{project.name}</h3>
        </div>
        <button type="button" className="focus-state" aria-label="Fechar detalhes" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="engineering-dialog-content">
        <p className="engineering-summary">{project.summary}</p>
        <p className="engineering-status">{project.status}</p>
        <div className="project-actions engineering-links">
          {project.downloadUrl
            ? <a className="focus-state engineering-primary" href={project.downloadUrl}>Baixar para Windows x64 <Download size={16} aria-hidden="true" /></a>
            : <a className="focus-state engineering-primary" href={project.documentationUrl} target="_blank" rel="noopener noreferrer">Documentação <ExternalLink size={15} aria-hidden="true" /></a>}
          <a className="focus-state" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Código-fonte <Github size={15} aria-hidden="true" /></a>
          <a className="focus-state" href={project.releaseUrl} target="_blank" rel="noopener noreferrer">Release v0.1.0 <ExternalLink size={15} aria-hidden="true" /></a>
        </div>
        {project.metrics && results}
        <Evidence figure={{ ...project.capture, image: project.image, alt: project.previewAlt }} />
        <div className="engineering-detail">
          <dl>
            <div><dt>Problema</dt><dd>{project.problem}</dd></div>
            <div><dt>Solução</dt><dd>{project.solution}</dd></div>
            <div><dt>Decisões técnicas</dt><dd>{project.decision}</dd></div>
          </dl>
          <div>
            <h4>Tecnologias</h4>
            <p>{project.technologies.join(" · ")}</p>
            <h4>Funcionalidades</h4>
            <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          </div>
        </div>
        {!project.metrics && results}
        {project.evidence && <div className="engineering-evidence">
          {project.evidence.map(figure => <Evidence key={figure.image} figure={figure} lazy />)}
        </div>}
        <div className="engineering-use">
          <h4>Como usar</h4>
          <p>{project.instructions}</p>
          <a className="focus-state" href={project.documentationUrl} target="_blank" rel="noopener noreferrer">Guia completo no README <ExternalLink size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </dialog>
  );
}

function Evidence({ figure, lazy = false }: { figure: ProjectFigure; lazy?: boolean }) {
  return (
    <figure className="engineering-figure">
      <a href={projectImage(figure)} target="_blank" rel="noopener" className="focus-state">
        <img width={figure.width} height={figure.height} src={projectImage(figure)} alt={figure.alt}
          loading={lazy ? "lazy" : "eager"} decoding="async" />
        <span className="sr-only">Abrir imagem em tamanho original</span>
      </a>
      <figcaption>{figure.caption}</figcaption>
    </figure>
  );
}
