import type { Project } from "./projects";

export const engineeringAreas = {
  desktop: "Desktop",
  backend: "Back-end",
  automation: "Automação",
  networks: "Redes",
  database: "Banco de dados",
  data: "Processamento de dados",
} as const;

export type EngineeringArea = keyof typeof engineeringAreas;

export interface ProjectFigure {
  image: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface EngineeringProject extends Project {
  areas: readonly EngineeringArea[];
  summary: string;
  results: string;
  metrics?: readonly { value: string; label: string }[];
  instructions: string;
  capture: Omit<ProjectFigure, "image" | "alt">;
  evidence?: readonly ProjectFigure[];
  githubUrl: string;
  releaseUrl: string;
  documentationUrl: string;
  downloadUrl?: string;
}

type Entry = Omit<EngineeringProject, "status" | "githubUrl" | "releaseUrl" | "documentationUrl" | "downloadUrl"> & {
  windowsAsset?: string;
};

function entry({ windowsAsset, ...project }: Entry): EngineeringProject {
  const githubUrl = `https://github.com/MateusBueno2034/${project.name}`;
  return {
    ...project,
    status: windowsAsset ? "Windows x64 · v0.1.0" : "Execução local · v0.1.0",
    githubUrl,
    releaseUrl: `${githubUrl}/releases/tag/v0.1.0`,
    documentationUrl: `${githubUrl}/blob/v0.1.0/README.md`,
    downloadUrl: windowsAsset ? `${githubUrl}/releases/download/v0.1.0/${windowsAsset}` : undefined,
  };
}

export const engineeringProjects = [
  entry({
    id: "fileorganizer",
    name: "FileOrganizer",
    type: "Automação · Desktop",
    areas: ["automation", "desktop"],
    windowsAsset: "FileOrganizer-0.1.0-windows-x64.zip",
    summary: "Organização de arquivos locais com prévia de mudanças e histórico reversível.",
    problem: "Arrumar grandes pastas manualmente toma tempo e facilita a troca acidental de nomes ou destinos.",
    solution: "Uma interface desktop e uma CLI que organizam arquivos por categoria, extensão ou data de modificação.",
    decision: "A GUI e a CLI compartilham o planejador. O executor revalida a origem e protege destinos já ocupados. Antes da restauração, o histórico permite conferir a identidade e o SHA-256 do arquivo.",
    technologies: ["Python", "CustomTkinter", "PyInstaller", "pytest"],
    features: ["Regras personalizáveis e prévia do plano", "Políticas para conflitos de nomes", "Histórico, restauração e exportação CSV"],
    results: "A versão v0.1.0 oferece um pacote portátil Windows x64 com arquivo de verificação SHA-256. O repositório documenta os testes com pastas temporárias e os limites da restauração.",
    instructions: "No Windows x64, instale o Visual C++ Redistributable v14 x64, extraia todo o ZIP e abra FileOrganizer.exe. Escolha uma pasta e revise a prévia antes de confirmar.",
    image: "fileorganizer.webp",
    previewAlt: "Prévia de organização do FileOrganizer com arquivos fictícios",
    capture: { width: 1650, height: 992, caption: "Prévia de organização com arquivos fictícios" },
    accent: "#b6a8d0",
  }),
  entry({
    id: "stockmanager",
    name: "StockManager",
    type: "Desktop · Programação de sistemas",
    areas: ["desktop"],
    windowsAsset: "StockManager-0.1.0-windows-x64.zip",
    summary: "Controle de estoque em C com interface nativa do Windows e persistência binária.",
    problem: "Acompanhar entradas, saídas e ajustes exige que o saldo do produto permaneça coerente com seu histórico.",
    solution: "Aplicativo Win32 com cadastro, movimentações, relatórios de estoque e cópias de segurança.",
    decision: "O formato binário é versionado e usa CRC-32 para detectar corrupção acidental. As leituras conferem a sequência dos saldos. Valores monetários são armazenados em centavos inteiros.",
    technologies: ["C17", "Win32 API", "CMake", "CTest", "Arquivos binários"],
    features: ["Produtos, entradas, saídas e ajustes", "Seis relatórios com exportação CSV", "Backup, restauração e verificação de integridade"],
    results: "O README documenta uma suíte CTest com cobertura de corrupção, falhas de gravação e coerência dos saldos. Há configuração de validação com sanitizadores de memória.",
    instructions: "Extraia todo o ZIP no Windows 10 ou 11 x64 e abra StockManager.exe. Cadastre um produto para registrar a primeira movimentação.",
    image: "stockmanager.png",
    previewAlt: "Painel Win32 do StockManager com indicadores de quatro produtos fictícios",
    capture: { width: 1384, height: 817, caption: "Interface Win32 com uma base fictícia" },
    accent: "#9bbec5",
  }),
  entry({
    id: "networkmonitor",
    name: "NetworkMonitor",
    type: "Redes · Desktop",
    areas: ["networks", "desktop"],
    windowsAsset: "NetworkMonitor-0.1.0-windows-x64.zip",
    summary: "Monitora conectividade, latência e tráfego por interface com histórico local.",
    problem: "Identificar instabilidades é difícil quando as medições de conectividade e tráfego ficam dispersas.",
    solution: "Painel desktop com gráficos, alertas, seleção de interface e histórico exportável.",
    decision: "Uma thread de aquisição registra o histórico em SQLite e publica as medições em uma fila limitada. A interface consome a fila no loop do Tk.",
    technologies: ["Python", "CustomTkinter", "Matplotlib", "psutil", "SQLite", "PyInstaller", "pytest"],
    features: ["Latência, jitter e perda de pacotes", "Tráfego atual por interface e gráficos", "Alertas e exportação CSV com filtros"],
    results: "O repositório documenta testes com respostas de ping simuladas e verificação da interface no Windows. As taxas exibidas são do tráfego observado pela interface. A capacidade máxima da conexão não é medida.",
    instructions: "Com o Visual C++ Redistributable v14 x64 instalado, extraia todo o ZIP e execute NetworkMonitor.exe. O parâmetro --demo abre uma sessão com dados fictícios.",
    image: "networkmonitor.webp",
    previewAlt: "Painel do NetworkMonitor com gráficos de uma interface Wi-Fi de demonstração",
    capture: { width: 1375, height: 925, caption: "Painel com medições fictícias de uma interface simulada" },
    accent: "#93bad0",
  }),
  entry({
    id: "databaselab",
    name: "DatabaseLab",
    type: "Banco de dados · Engenharia de software",
    areas: ["database", "backend"],
    summary: "Laboratório PostgreSQL com modelagem relacional, operações transacionais e análise de consultas.",
    problem: "Estudar como modelagem, permissões e índices afetam consistência e tempo de consulta em um comércio eletrônico fictício.",
    solution: "Laboratório com 11 tabelas de negócio, 12 consultas documentadas e rotinas para migração, teste e benchmark.",
    decision: "Restrições relacionais, permissões por perfil e rotinas PL/pgSQL protegem as operações. Um índice parcial atende à fila dos 25 pedidos pendentes mais recentes.",
    technologies: ["SQL", "PostgreSQL", "PL/pgSQL", "Docker", "pgTAP"],
    features: ["Views, funções, procedures e triggers", "Integridade referencial e controle de concorrência", "Backup, restauração e comparação de planos de execução"],
    metrics: [
      { value: "8,608 ms", label: "Mediana sem índice parcial" },
      { value: "0,037 ms", label: "Mediana com índice parcial" },
      { value: "≈ 99,57%", label: "Redução no tempo da consulta" },
    ],
    results: "Benchmark da fila de pedidos pendentes em uma base fictícia de 150 mil pedidos, sob as condições registradas no README. A Release também documenta 56 asserções pgTAP aprovadas e um cenário de concorrência com duas sessões.",
    instructions: "Siga o README para configurar o ambiente local com Docker Compose, aplicar as migrações e carregar os dados. Execute o catálogo de consultas para explorar o laboratório.",
    image: "databaselab-benchmark.png",
    previewAlt: "Terminal com os planos de execução e as medianas do benchmark do DatabaseLab",
    capture: { width: 1788, height: 1188, caption: "Planos de execução e medianas do benchmark" },
    evidence: [
      { image: "databaselab-modelo.svg", alt: "Diagrama entidade-relacionamento do comércio eletrônico fictício", caption: "Modelo entidade-relacionamento", width: 1398, height: 1794 },
      { image: "databaselab-testes.png", alt: "Terminal com o resumo das asserções pgTAP do DatabaseLab", caption: "Execução das asserções pgTAP", width: 1106, height: 238 },
    ],
    accent: "#b9b28c",
  }),
  entry({
    id: "loganalyzer",
    name: "LogAnalyzer",
    type: "Processamento de dados · Concorrência",
    areas: ["data", "desktop"],
    windowsAsset: "LogAnalyzer-0.1.0-windows-x64.zip",
    summary: "Analisa grandes arquivos de log locais com busca, filtros e relatórios.",
    problem: "Explorar logs extensos pede acesso aos registros sem carregar toda a entrada na memória.",
    solution: "Aplicativo Go e Fyne com importação cancelável, painel de ocorrências e pesquisa por texto ou expressão regular.",
    decision: "O motor lê dados em streaming e usa um pool limitado de goroutines, channels e um índice temporário em disco. A consulta aos registros é paginada.",
    technologies: ["Go", "Fyne", "Goroutines", "Channels", "CSV", "JSON"],
    features: ["Logs em texto, JSON Lines e acesso HTTP", "Filtros por período, severidade e arquivo", "Painel de padrões e exportação CSV ou JSON"],
    metrics: [
      { value: "17,07 MiB", label: "Pico do motor sem interface gráfica" },
      { value: "122.278 reg./s", label: "Taxa com quatro workers" },
      { value: "≈ 10,6%", label: "Ganho de vazão frente a um worker" },
    ],
    results: "Medição documentada com arquivo fictício de 1 GB em Windows 11 x64. A memória mede o pico do processo do motor sem Fyne. Taxa e consumo dependem do ambiente e dos dados. O README registra a validação com go test -race.",
    instructions: "Extraia todo o ZIP no Windows x64 e abra LogAnalyzer.exe. Adicione arquivos locais, inicie a análise e use o Explorador para filtrar os registros.",
    image: "loganalyzer.webp",
    previewAlt: "Dashboard do LogAnalyzer com resultados de uma importação fictícia",
    capture: { width: 1430, height: 1014, caption: "Dashboard de uma importação fictícia" },
    evidence: [
      { image: "loganalyzer-explorador.webp", alt: "Explorador do LogAnalyzer com filtros e resultados de busca", caption: "Explorador de registros e filtros", width: 1430, height: 1014 },
    ],
    accent: "#a5c0a0",
  }),
  entry({
    id: "inventoryapi",
    name: "InventoryAPI",
    type: "Back-end · API REST",
    areas: ["backend", "database"],
    summary: "API de estoque em Java com movimentações transacionais e documentação OpenAPI.",
    problem: "Registrar movimentos concorrentes de estoque exige validação, persistência consistente e um contrato de API verificável.",
    solution: "API REST em camadas para categorias, produtos, movimentações, histórico e resumos de estoque.",
    decision: "DTOs validados e tratamento global de erros definem a entrada. As movimentações usam transações e controle de concorrência. O Flyway gerencia as migrações do PostgreSQL.",
    technologies: ["Java 21", "Spring Boot", "Spring Data JPA", "Hibernate", "PostgreSQL", "Flyway", "Maven", "Docker", "Swagger", "JUnit"],
    features: ["13 operações REST documentadas em OpenAPI", "Validação, filtros e paginação", "Endpoint de estoque baixo e resumo financeiro"],
    metrics: [
      { value: "13", label: "Operações REST exercitadas" },
      { value: "13", label: "Testes automatizados aprovados na Release" },
    ],
    results: "A v0.1.0 documenta quatro testes unitários e nove de integração. É uma API para demonstração local, sem autenticação nesta versão.",
    instructions: "Configure o ambiente conforme o README e inicie a API com Docker Compose. Use o Swagger UI local para consultar e testar as operações.",
    image: "inventoryapi.png",
    previewAlt: "Swagger UI da InventoryAPI com a consulta de produtos em estoque baixo",
    capture: { width: 1360, height: 2103, caption: "Swagger UI da consulta de estoque baixo" },
    evidence: [
      { image: "inventoryapi-movimentacao.png", alt: "Swagger UI da InventoryAPI com o cadastro de uma movimentação", caption: "Swagger UI da operação de movimentação", width: 1360, height: 2657 },
    ],
    accent: "#caa797",
  }),
] as const satisfies readonly EngineeringProject[];
