interface Course {
  title: string;
  org: string;
  desc: string;
  tag: string;
  status?: "Concluído" | "Em andamento";
  credentialUrl?: string;
}

export const courses: readonly Course[] = [
  {
    title: "Imersão Digital Front-End",
    org: "Alura",
    desc: "Desenvolvimento web moderno com HTML, CSS e JavaScript.",
    tag: "Front-End",
  },
  {
    title: "Algoritmos e Programação",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Lógica de programação e fundamentos de algoritmos.",
    tag: "Fundamentos",
  },
  {
    title: "Python 3 – Mundo 1",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Fundamentos da linguagem Python e primeiros conceitos de programação.",
    tag: "Linguagem",
  },
  {
    title: "Python 3 – Mundo 2",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Estruturas condicionais, repetições e controle de fluxo em Python.",
    tag: "Linguagem",
  },
  {
    title: "Python 3 – Mundo 3",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Estruturas de dados e aprofundamento da programação em Python.",
    tag: "Linguagem",
  },
  {
    title: "Python 3 – Mundo 4",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Continuação e aprofundamento dos estudos em Python.",
    tag: "Linguagem",
  },
  {
    title: "JavaScript",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Fundamentos de JavaScript e programação para aplicações web.",
    tag: "Linguagem",
  },
  {
    title: "Git e GitHub",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Controle de versão, gerenciamento de repositórios e colaboração utilizando Git e GitHub.",
    tag: "Ferramentas",
  },
  {
    title: "PHP Moderno: Módulo 01",
    org: "Curso em Vídeo — Gustavo Guanabara",
    desc: "Fundamentos de PHP moderno e programação no lado do servidor.",
    tag: "Linguagem",
  },
  {
    title: "CS50 — Introduction to Computer Science",
    org: "Harvard University",
    desc: "Fundamentos de ciência da computação, pensamento computacional, Scratch, C, algoritmos, memória, estruturas de dados, Python, SQL, desenvolvimento web e introdução à inteligência artificial.",
    tag: "Ciência da computação",
  },
  {
    title: "Currículo Full-Stack",
    org: "freeCodeCamp",
    desc: "Trilha prática com seis certificações: Responsive Web Design, JavaScript Algorithms and Data Structures, Front End Development Libraries, Python Programming, Relational Databases e Back End Development and APIs.",
    tag: "Desenvolvimento Full-Stack",
  },
  {
    title: "6.0001 — Introduction to CS and Programming in Python",
    org: "MIT OpenCourseWare",
    desc: "Fundamentos da ciência da computação e introdução à programação utilizando Python.",
    tag: "Programação",
  },
  {
    title: "6.0002 — Introduction to Computational Thinking and Data Science",
    org: "MIT OpenCourseWare",
    desc: "Pensamento computacional, análise de dados e resolução de problemas utilizando Python.",
    tag: "Ciência de dados",
  },
  {
    title: "6.S096 — Introduction to C and C++",
    org: "MIT OpenCourseWare",
    desc: "Fundamentos de C e C++, gerenciamento de memória, ponteiros e programação orientada a objetos.",
    tag: "Linguagem",
  },
  {
    title: "6.006 — Introduction to Algorithms",
    org: "MIT OpenCourseWare",
    desc: "Estudo de algoritmos, estruturas de dados e análise de complexidade computacional.",
    tag: "Algoritmos",
  },
  {
    title: "Currículo de Desenvolvimento Full-Stack",
    org: "The Odin Project",
    desc: "Formação prática em desenvolvimento web com HTML, CSS, JavaScript, Git, projetos práticos e trilhas de especialização em Full Stack JavaScript ou Ruby on Rails.",
    tag: "Desenvolvimento Full-Stack",
  },
  {
    title: "Discover",
    org: "Rocketseat",
    desc: "Introdução à programação e ao desenvolvimento web com HTML, CSS, JavaScript, Git, GitHub e construção de um projeto prático.",
    tag: "Fundamentos",
  },
];
