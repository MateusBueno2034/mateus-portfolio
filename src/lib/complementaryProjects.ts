interface ComplementaryProject {
  id: string;
  name: string;
  type: string;
  summary: string;
  technologies: readonly string[];
  supportingTechnologies: readonly string[];
  githubUrl: string;
}

export const complementaryProjects: readonly ComplementaryProject[] = [
  {
    id: "fileorganizer",
    name: "FileOrganizer",
    type: "Automação · Desktop",
    summary: "Aplicativo para organização automatizada de arquivos.",
    technologies: ["Python", "CustomTkinter"],
    supportingTechnologies: ["PyInstaller", "pytest"],
    githubUrl: "https://github.com/MateusBueno2034/FileOrganizer",
  },
  {
    id: "stockmanager",
    name: "StockManager",
    type: "Desktop · Programação de sistemas",
    summary: "Aplicativo nativo para gerenciamento de estoque.",
    technologies: ["C17", "Win32 API"],
    supportingTechnologies: ["CMake", "CTest", "Arquivos binários"],
    githubUrl: "https://github.com/MateusBueno2034/StockManager",
  },
  {
    id: "networkmonitor",
    name: "NetworkMonitor",
    type: "Redes · Desktop",
    summary: "Monitoramento de conectividade e tráfego de rede em tempo real.",
    technologies: ["Python", "SQLite", "psutil"],
    supportingTechnologies: ["CustomTkinter", "Matplotlib", "PyInstaller", "pytest"],
    githubUrl: "https://github.com/MateusBueno2034/NetworkMonitor",
  },
  {
    id: "databaselab",
    name: "DatabaseLab",
    type: "Banco de dados · Engenharia de software",
    summary: "Modelagem relacional, integridade transacional e otimização de consultas.",
    technologies: ["SQL", "PostgreSQL", "Docker"],
    supportingTechnologies: ["PL/pgSQL", "pgTAP"],
    githubUrl: "https://github.com/MateusBueno2034/DatabaseLab",
  },
  {
    id: "loganalyzer",
    name: "LogAnalyzer",
    type: "Processamento de dados · Concorrência",
    summary: "Análise de grandes arquivos de log com processamento concorrente.",
    technologies: ["Go", "Fyne"],
    supportingTechnologies: ["Goroutines", "Channels", "CSV", "JSON"],
    githubUrl: "https://github.com/MateusBueno2034/LogAnalyzer",
  },
  {
    id: "inventoryapi",
    name: "InventoryAPI",
    type: "Back-end · API REST",
    summary: "API REST para gerenciamento de estoque.",
    technologies: ["Java", "Spring Boot", "PostgreSQL"],
    supportingTechnologies: ["Spring Data JPA", "Hibernate", "Flyway", "Maven", "Docker", "Swagger", "JUnit"],
    githubUrl: "https://github.com/MateusBueno2034/InventoryAPI",
  },
];
