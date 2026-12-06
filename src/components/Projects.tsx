import { ExternalLink, Github } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { featuredProjects, projectAnchor, projectImage, projectNumber, type Project } from "../lib/projects";
import { useAchievements } from "../lib/achievements";
import { useAudio } from "../lib/audio";
import { emitSceneFocus } from "../lib/sceneEvents";
import { EngineeringGallery } from "./EngineeringGallery";

export function Projects() {
  const section = useRef<HTMLElement>(null);
  const [featured, setFeatured] = useState(featuredProjects[0].id);
  const showcase = useCallback((id: string) => {
    setFeatured(id);
    emitSceneFocus("projetos", id);
  }, []);

  useEffect(() => {
    if (!section.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const current = entries.find((entry) => entry.isIntersecting);
      if (current) showcase(current.target.id.slice("projeto-".length));
    }, { rootMargin: "-28% 0px -46% 0px" });
    section.current.querySelectorAll("article").forEach((article) => observer.observe(article));
    return () => observer.disconnect();
  }, [showcase]);

  return (
    <section id="projetos" ref={section} aria-labelledby="projects-heading" className="project-section section-space px-5 sm:px-8 lg:px-10">
      <div className="site-container">
        <header className="chapter-header project-section-heading">
          <p className="eyebrow">Trabalho selecionado</p>
          <h2 id="projects-heading">Projetos.</h2>
          <p>Aplicações web em destaque e projetos de engenharia de software.</p>
          <div className="gallery-choices" role="group" aria-label="Projeto em exibição">
            {featuredProjects.map(project => <button key={project.id} type="button" className="focus-state"
              aria-pressed={featured === project.id} onClick={() => showcase(project.id)}>{project.name}</button>)}
          </div>

        </header>
        {featuredProjects.map((project, index) => <ProjectCase key={project.id} project={project} index={index} onFocusProject={showcase} />)}
        <EngineeringGallery onFocusProject={showcase} />
      </div>
    </section>
  );
}

function ProjectCase({ project, index, onFocusProject }: { project: Project; index: number; onFocusProject: (id: string) => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { unlock } = useAchievements();
  const { play } = useAudio();
  const focus = () => onFocusProject(project.id);
  const openProject = () => {
    play("project_reveal");
    unlock("project-explorer");
  };

  return (
    <article id={projectAnchor(project.id)} tabIndex={-1} aria-labelledby={`${project.id}-title`} className="project-case" onPointerEnter={focus} onFocusCapture={focus}>
      <div className="project-caption">
        <span className="project-index">{projectNumber(index)}</span>
        <div>
          <p className="eyebrow">{project.type}</p>
          <h3 id={`${project.id}-title`}>{project.name}</h3>
        </div>
        <span className="project-status">{project.status}</span>
      </div>
      <div className="project-case-grid">
        <figure className="project-media">
          {imageFailed ? (
            <p role="status">Captura indisponível.</p>
          ) : (
            <img src={projectImage(project)} alt={project.previewAlt} width={1440} height={810} loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
          )}
        </figure>
        <div className="project-copy">
          <dl>
            <div><dt>Problema</dt><dd>{project.problem}</dd></div>
            <div><dt>Solução</dt><dd>{project.solution}</dd></div>
            <div><dt>Decisão técnica</dt><dd>{project.decision}</dd></div>
          </dl>
          <p className="project-stack">{project.technologies.join(" · ")}</p>
          <details>
            <summary className="focus-state">Funcionalidades</summary>
            <ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          </details>
          {(project.demoUrl || project.githubUrl) && (
            <div className="project-actions">
              {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" onClick={openProject} data-audio-hover className="focus-state">Demonstração <ExternalLink size={15} aria-hidden="true" /></a>}
              {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" onClick={openProject} data-audio-hover className="focus-state">Código-fonte <Github size={15} aria-hidden="true" /></a>}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
