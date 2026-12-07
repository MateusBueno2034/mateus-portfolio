import { complementaryProjects } from "./complementaryProjects";

export interface Project {
  id: string;
  name: string;
  type: string;
  status: string;
  problem: string;
  solution: string;
  decision: string;
  technologies: readonly string[];
  features: readonly string[];
  image: string;
  previewAlt: string;
  accent: string;
  githubUrl?: string;
  demoUrl?: string;
}

export const featuredProjects: readonly Project[] = [
  {
    id: "finora",
    name: "Finora",
    type: "Finanças pessoais",
    status: "Demonstração pública",
    problem: "Consolidar receitas e despesas, consultar o saldo e entender para onde vai o dinheiro.",
    solution: "Um gerenciador financeiro com painel, filtros e visualização de gastos por categoria.",
    decision: "As transações ficam no navegador via LocalStorage. A exportação e a importação de backups permitem transportar os dados sem depender de um servidor.",
    technologies: ["React", "TypeScript", "Tailwind CSS", "Vite", "LocalStorage"],
    features: ["Cadastro, edição e exclusão de transações", "Painel com receitas, despesas e saldo", "Busca e filtros", "Gastos por categoria", "Validação de dados e backups"],
    image: "finora.webp",
    previewAlt: "Painel do Finora com saldo, receitas e despesas",
    accent: "#9bb9a3",
    githubUrl: "https://github.com/MateusBueno2034/Finora",
    demoUrl: "https://mateusbueno2034.github.io/Finora/",
  },
  {
    id: "mesaflow",
    name: "MesaFlow",
    type: "SaaS para alimentação",
    status: "MVP em desenvolvimento",
    problem: "Centralizar as operações de restaurantes com múltiplas empresas e unidades.",
    solution: "Um MVP que reúne catálogo, pedidos e comandas, caixa, estoque e pagamentos.",
    decision: "O modelo usa Supabase e PostgreSQL. Políticas de segurança por linha (RLS) aplicam regras de acesso no banco, junto às permissões da aplicação.",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "Supabase", "PostgreSQL", "SQL", "RLS", "Docker"],
    features: ["Empresas e unidades", "Autenticação e permissões", "Produtos, pedidos e comandas", "Sessões de caixa", "Estoque, pagamentos e relatórios"],
    image: "mesaflow.webp",
    previewAlt: "Painel operacional do MesaFlow",
    accent: "#d2aa76",
  },
  {
    id: "smokehouse",
    name: "SmokeHouse",
    type: "Landing page",
    status: "Demonstração pública · marca fictícia",
    problem: "Apresentar a proposta visual de uma hamburgueria artesanal em uma página que funcione em diferentes telas.",
    solution: "Uma landing page responsiva com menu móvel e navegação entre seções.",
    decision: "A estrutura utiliza HTML e CSS, com JavaScript e jQuery nas interações e ScrollReveal para revelar elementos durante a rolagem.",
    technologies: ["HTML", "CSS", "JavaScript", "jQuery", "ScrollReveal"],
    features: ["Menu móvel", "Navegação suave", "Animações durante a rolagem"],
    image: "smokehouse.webp",
    previewAlt: "Página inicial da hamburgueria fictícia SmokeHouse",
    accent: "#c18066",
    githubUrl: "https://github.com/MateusBueno2034/SmokeHouse",
    demoUrl: "https://mateusbueno2034.github.io/SmokeHouse/",
  },
];

export const projects = [...featuredProjects, ...complementaryProjects];
export const projectAnchor = (id: string) => `projeto-${id}`;
export const projectImage = ({ image }: Pick<Project, "image">) => `${import.meta.env.BASE_URL}images/projects/${image}`;
export const projectNumber = (index: number) => String(index + 1).padStart(2, "0");
