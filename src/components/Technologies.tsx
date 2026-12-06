import { ArrowDownRight } from "lucide-react";
import { useEffect, useState } from "react";
import { projectAnchor } from "../lib/projects";
import { emitSceneFocus } from "../lib/sceneEvents";
import { technologies } from "../lib/technologies";

export function Technologies() {
  const [selected, setSelected] = useState(technologies[0]);
  useEffect(() => { emitSceneFocus("tecnologias", selected.name); }, [selected]);

  return (
    <section id="tecnologias" aria-labelledby="technologies-heading" className="technology-section section-space px-5 sm:px-8 lg:px-10">
      <div className="site-container">
        <header className="chapter-header technical-heading">
          <p className="eyebrow">Ferramentas e linguagens</p>
          <h2 id="technologies-heading">Tecnologias.</h2>
          <p>Selecione uma tecnologia para ver como ela se conecta aos projetos.</p>
        </header>
        <div className="technology-layout">
          <ul aria-label="Selecionar tecnologia" className="technology-choices">
            {technologies.map((technology) => (
              <li key={technology.name}>
                <button type="button" className="focus-state" aria-pressed={technology === selected}
                  aria-controls="technology-detail" onFocus={() => emitSceneFocus("tecnologias", technology.name)}
                  onPointerEnter={() => emitSceneFocus("tecnologias", technology.name)}
                  onPointerLeave={() => emitSceneFocus("tecnologias", selected.name)}
                  onClick={() => setSelected(technology)}>
                  {technology.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="technology-result">

            <div id="technology-detail" className="technology-detail">
              <span className="eyebrow">{selected.category}</span>
              <div aria-live="polite" aria-atomic="true">
                <h3>{selected.name}</h3>
                <p>{selected.description}</p>
              </div>
              {selected.projects.length > 0 && (
                <ul aria-label="Projetos relacionados">
                  {selected.projects.map((project) => (
                    <li key={project.id}><a className="focus-state" href={`#${projectAnchor(project.id)}`}>{project.name} <ArrowDownRight size={15} aria-hidden="true" /></a></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
