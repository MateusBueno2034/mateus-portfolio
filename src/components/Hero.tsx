import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useState } from "react";

const compactPhoto = `${import.meta.env.BASE_URL}images/profile/mateus-640.webp`;
const photo = `${import.meta.env.BASE_URL}images/profile/mateus.webp`;

export function Hero() {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <section id="hero" aria-labelledby="hero-title" className="hero-v2 px-5 sm:px-8 lg:px-10">
      <div className="site-container hero-layout">
        <div className="hero-copy">
          <p className="eyebrow"><span className="hero-signal" aria-hidden="true" /> Disponível para estágio</p>
          <h1 id="hero-title" tabIndex={-1}>Mateus Henrique <span>Bueno de Carvalho</span></h1>
          <p className="hero-role">Engenharia de Software <span aria-hidden="true">/</span> Desenvolvimento front-end</p>
          <p className="hero-description">Desenvolvo aplicações web com React e TypeScript, de ferramentas que guardam dados no navegador a interfaces para operações de restaurantes.</p>
          <div className="hero-actions">
            <a className="hero-primary focus-state" href="#projetos">Ver projetos <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="hero-secondary focus-state" href="#contato">Contato <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>

        <figure className="hero-portrait">
          <div className="hero-portrait-frame">
            {imageFailed ? <span aria-hidden="true">M.</span> : (
              <img src={photo} srcSet={`${compactPhoto} 640w, ${photo} 1079w`} sizes="(max-width: 479px) 65vw, (max-width: 767px) 304px, (max-width: 1023px) 30vw, 384px" alt="Mateus Henrique Bueno de Carvalho" width={1079} height={1457} fetchPriority="high" decoding="async" onError={() => setImageFailed(true)} />
            )}
          </div>
          <figcaption>Vianópolis, Goiás</figcaption>
        </figure>
      </div>
    </section>
  );
}
