import { featuredProjects, projects } from "./projects";

export const technologyAreas = ["Interfaces", "Linguagens", "Desktop", "Back-end", "Dados", "Redes e processamento", "Ferramentas"] as const;
type TechnologyArea = typeof technologyAreas[number];

const details: Record<string, readonly [area: TechnologyArea, description: string]> = {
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
  "Node.js": ["Back-end", "Ambiente de execução JavaScript para estudos de back-end."],
  Python: ["Linguagens", "Implementação de automação de arquivos, CLI e monitoramento de rede."],
  SQL: ["Dados", "Consultas, manipulação de dados e regras no banco."],
  PostgreSQL: ["Dados", "Banco relacional com migrations, relacionamentos e políticas."],
  Supabase: ["Dados", "Serviços de autenticação e dados conectados ao PostgreSQL."],
  RLS: ["Dados", "Políticas que controlam o acesso a linhas no banco."],
  Docker: ["Ferramentas", "Ambientes locais de banco de dados, API, testes e serviços Supabase."],
  CustomTkinter: ["Desktop", "Componentes Tk usados nas interfaces gráficas em Python."],
  PyInstaller: ["Ferramentas", "Empacotamento dos aplicativos Python para distribuição portátil no Windows."],
  pytest: ["Ferramentas", "Testes com arquivos temporários, regras de organização e sondagens simuladas."],
  C: ["Linguagens", "Núcleo de estoque em C17 com persistência binária e consistência dos saldos."],
  "Win32 API": ["Desktop", "Janela e controles nativos do StockManager no Windows."],
  CMake: ["Ferramentas", "Configuração de builds em C e integração com a suíte CTest."],
  CTest: ["Ferramentas", "Execução de testes do núcleo em C em bases temporárias."],
  "Arquivos binários": ["Dados", "Persistência local versionada, com CRC-32 e validação dos registros."],
  Matplotlib: ["Desktop", "Visualização de séries de latência e tráfego na interface Tk."],
  psutil: ["Redes e processamento", "Leitura dos contadores das interfaces de rede."],
  SQLite: ["Dados", "Banco local para histórico de medições e filtros de rede."],
  "PL/pgSQL": ["Dados", "Implementação de rotinas transacionais e regras no PostgreSQL."],
  pgTAP: ["Ferramentas", "Asserções de integridade e comportamento de operações SQL."],
  Go: ["Linguagens", "Processamento por streaming e concorrência para a análise de logs."],
  Fyne: ["Desktop", "Interface gráfica em Go para importar, filtrar e explorar arquivos de log."],
  Goroutines: ["Redes e processamento", "Workers concorrentes com limite definido durante a importação de logs."],
  Channels: ["Redes e processamento", "Comunicação entre etapas do processamento concorrente."],
  CSV: ["Dados", "Formato de exportação dos resultados de análise e filtros."],
  JSON: ["Dados", "Interpretação de logs em JSON Lines e exportação estruturada."],
  Java: ["Linguagens", "Implementação da API de estoque e suas regras de negócio em Java 21."],
  "Spring Boot": ["Back-end", "Camada HTTP, validação de requisições e tratamento de erros da API."],
  "Spring Data JPA": ["Back-end", "Repositórios e operações transacionais sobre os dados relacionais."],
  Hibernate: ["Back-end", "Mapeamento das entidades e acesso relacional via JPA."],
  Flyway: ["Dados", "Migrações versionadas do esquema PostgreSQL da API."],
  Maven: ["Ferramentas", "Build, resolução de dependências e execução dos testes Java."],
  Swagger: ["Back-end", "Interface interativa para consultar e exercitar as operações OpenAPI."],
  JUnit: ["Ferramentas", "Testes unitários e de integração da API de estoque."],
  Git: ["Ferramentas", "Controle de versão do código, dos testes e da documentação."],
  GitHub: ["Ferramentas", "Repositórios públicos e distribuição das versões documentadas."],
};

export const featuredTechnologyNames = [...new Set([
  ...featuredProjects.flatMap(({ technologies }) => technologies),
  "Node.js", "Python",
])];

const projectTechnologies = projects.map(project => ({
  project,
  names: [
    ...project.technologies.map(name => name === "C17" ? "C" : name),
    ...("supportingTechnologies" in project ? project.supportingTechnologies : []),
  ],
}));

export const technologies = [...new Set([
  ...featuredTechnologyNames,
  ...projectTechnologies.flatMap(({ names }) => names),
  "Git", "GitHub",
])].map((name) => {
  const [category, description] = details[name] ?? ["Ferramentas", "Tecnologia usada nos projetos relacionados."];
  return {
    name,
    category,
    description,
    projects: projectTechnologies
      .filter(({ project, names }) => names.includes(name) || ((name === "Git" || name === "GitHub") && project.githubUrl))
      .map(({ project }) => project),
  };
});
