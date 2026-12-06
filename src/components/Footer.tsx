import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function Footer({ children }: { children: ReactNode }) {
  return (
    <footer className="portfolio-footer px-5 sm:px-8 lg:px-10">
      <div className="site-container footer-layout">
        <a href="#hero" className="focus-state footer-name" aria-label="M. Mateus Henrique Bueno de Carvalho, voltar ao topo"><span aria-hidden="true">M.</span> <span>Mateus Henrique Bueno de Carvalho</span></a>
        <div className="footer-controls">{children}</div>
        <a href="https://github.com/MateusBueno2034" target="_blank" rel="noopener noreferrer" className="focus-state footer-github">
          GitHub <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
