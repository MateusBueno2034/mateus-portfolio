import { Github } from "lucide-react";
import { complementaryProjects } from "../lib/complementaryProjects";
import { projectAnchor } from "../lib/projects";

export function ComplementaryProjects() {
  return (
    <section id="engenharia-de-software" aria-labelledby="complementary-projects-heading" className="complementary-projects">
      <h3 id="complementary-projects-heading">Projetos Complementares</h3>
      <div className="complementary-project-grid">
        {complementaryProjects.map(project => (
          <article key={project.id} id={projectAnchor(project.id)} tabIndex={-1}
            className="complementary-project" aria-labelledby={`${project.id}-title`}>
            <h4 id={`${project.id}-title`}>{project.name}</h4>
            <p>{project.summary}</p>
            <p className="complementary-project-stack">{project.technologies.join(" · ")}</p>
            <div className="project-actions">
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="focus-state">
                <Github size={15} aria-hidden="true" /> GitHub<span className="sr-only"> de {project.name}</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
