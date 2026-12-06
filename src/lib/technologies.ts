import { projects } from "./projects";

const details: Record<string, readonly [category: string, description: string]> = {
  React: ["Interfaces", "Componentes e estado para interfaces de aplicações web."],
  TypeScript: ["Linguagens", "Tipagem de componentes, dados e regras da aplicação."],
  JavaScript: ["Linguagens", "Comportamento e interações no navegador."],
  HTML: ["Interfaces", "Estrutura e semântica das páginas web."],
  CSS: ["Interfaces", "Composição visual e adaptação a diferentes telas."],
  "Tailwind CSS": ["Interfaces", "Estilização responsiva por classes utilitárias."],
  Vite: ["Ferramentas", "Ambiente de desenvolvimento e geração de builds."],
  LocalStorage: ["Dados", "Persistência de dados no próprio navegador."],
  jQuery: ["Interfaces", "Interações e manipulação do DOM na landing page."],
  ScrollReveal: ["Interfaces", "Entrada de elementos conforme a página avança."],
  "Node.js": ["Estudos", "Ambiente de execução JavaScript para estudos de back-end."],
  Python: ["Estudos", "Linguagem presente nos estudos de lógica e programação."],
  SQL: ["Dados", "Consultas, manipulação de dados e regras no banco."],
  PostgreSQL: ["Dados", "Banco relacional com migrations, relacionamentos e políticas."],
  Supabase: ["Dados", "Serviços de autenticação e dados conectados ao PostgreSQL."],
  RLS: ["Dados", "Políticas que controlam o acesso a linhas no banco."],
  Docker: ["Ferramentas", "Execução local dos serviços do Supabase em contêineres."],
};

export const technologies = [...new Set([
  ...projects.flatMap(({ technologies }) => technologies),
  "Node.js",
  "Python",
])].map((name) => {
  const [category, description] = details[name] ?? ["Ferramentas", "Tecnologia usada nos projetos relacionados."];
  return {
    name,
    category,
    description,
    projects: projects.flatMap((project, index) =>
      project.technologies.includes(name) ? [{ ...project, index }] : [],
    ),
  };
});
