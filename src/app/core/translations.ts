export interface Translations {
  nav: {
    home: string;
  };
  navbar: {
    about: string;
    skills: string;
    labs: string;
    blog: string;
    contact: string;
    toggleLanguage: string;
  };
  hero: {
    greeting: string;
    username: string;
    subtitle: string;
    viewWork: string;
    contactMe: string;
  };
  about: {
    title: string;
    p1: string;
    p2: string;
  };
  skills: {
    title: string;
    categories: {
      languages: string;
      frontend: string;
      databases: string;
      devops: string;
    };
  };
  labs: {
    title: string;
    loading: string;
    empty: string;
    error: string;
    codewarsError: string;
    viewOnGithub: string;
    codewarsCompleted: string;
    codewarsAttempted: string;
    codewarsLanguages: string;
    codewarsProfile: string;
  };
  contact: {
    title: string;
    lead: string;
  };
  blog: {
    title: string;
    subtitle: string;
    readMore: string;
    loading: string;
    empty: string;
    error: string;
    backToBlog: string;
    notFound: string;
    publishedOn: string;
    minutesToRead: string;
  };
  notFound: {
    title: string;
    backHome: string;
  };
  footer: {
    builtWith: string;
  };
}

export type AppLang = 'en' | 'es';

export const translations: Record<AppLang, Translations> = {
  en: {
    nav: { home: 'Home' },
    navbar: {
      about: 'About',
      skills: 'Skills',
      labs: 'Labs',
      blog: 'Blog',
      contact: 'Contact',
      toggleLanguage: 'Switch to Spanish',
    },
    hero: {
      greeting: "Hi, I'm",
      username: '@J4nn',
      subtitle:
        'Computer Science student at UIS, working close to the seam between systems and the web.',
      viewWork: 'View my work',
      contactMe: 'Get in touch',
    },
    about: {
      title: 'About',
      p1: "I'm a Computer Science student at UIS in Bucaramanga, graduating in 2027. I'm doing my thesis with the CALUMET research group: designing the Drive module for COMA, their academic community platform. It's the consumer-facing layer over an existing file-storage module — uploads, browsing, roles and permissions — one piece of a larger rebuild replacing a legacy JSP system with a modular monolith. It is in the design phase: problem statement and architecture, not implementation yet.",
      p2: 'Alongside the degree I work part-time as a frontend developer and QA assistant. I like understanding the layers I build on — my C++ always spells out std:: because I want to know where every name comes from. Daily driver: Fedora.',
    },
    skills: {
      title: 'Skills',
      categories: {
        languages: 'Backend & Languages',
        frontend: 'Frontend',
        databases: 'Databases',
        devops: 'DevOps & Tools',
      },
    },
    labs: {
      title: 'Labs',
      loading: 'Loading content...',
      empty: 'No public repositories yet — stay tuned.',
      error: 'Could not load repositories. Check back later.',
      codewarsError: 'Could not load Codewars stats. Check back later.',
      viewOnGithub: 'View on GitHub',
      codewarsCompleted: 'Completed',
      codewarsAttempted: 'Attempted',
      codewarsLanguages: 'Languages',
      codewarsProfile: 'View profile',
    },
    contact: {
      title: 'Contact',
      lead: 'Open to internships and new opportunities. No forms, no funnels — an email works fine.',
    },
    blog: {
      title: 'Blog',
      subtitle: 'Notes on frontend, Linux, and what I am learning while building.',
      readMore: 'Read post',
      loading: 'Loading post...',
      empty: 'No posts yet for this language.',
      error: 'Could not load blog posts. Try again later.',
      backToBlog: 'Back to blog',
      notFound: 'Post not found.',
      publishedOn: 'Published on',
      minutesToRead: 'min read',
    },
    notFound: {
      title: 'Page not found',
      backHome: 'Back home',
    },
    footer: {
      builtWith: 'Built with Angular',
    },
  },
  es: {
    nav: { home: 'Inicio' },
    navbar: {
      about: 'Sobre mí',
      skills: 'Skills',
      labs: 'Labs',
      blog: 'Blog',
      contact: 'Contacto',
      toggleLanguage: 'Cambiar a inglés',
    },
    hero: {
      greeting: 'Hola, soy',
      username: '@J4nn',
      // TODO(es): pending Spanish — English placeholder.
      subtitle:
        'Computer Science student at UIS, working close to the seam between systems and the web.',
      viewWork: 'Ver mi trabajo',
      contactMe: 'Contáctame',
    },
    about: {
      title: 'Sobre mí',
      // TODO(es): pending Spanish — English placeholders.
      p1: "I'm a Computer Science student at UIS in Bucaramanga, graduating in 2027. I'm doing my thesis with the CALUMET research group: designing the Drive module for COMA, their academic community platform. It's the consumer-facing layer over an existing file-storage module — uploads, browsing, roles and permissions — one piece of a larger rebuild replacing a legacy JSP system with a modular monolith. It is in the design phase: problem statement and architecture, not implementation yet.",
      p2: 'Alongside the degree I work part-time as a frontend developer and QA assistant. I like understanding the layers I build on — my C++ always spells out std:: because I want to know where every name comes from. Daily driver: Fedora.',
    },
    skills: {
      title: 'Skills',
      categories: {
        languages: 'Backend y Lenguajes',
        frontend: 'Frontend',
        databases: 'Bases de Datos',
        devops: 'DevOps y Herramientas',
      },
    },
    labs: {
      title: 'Labs',
      loading: 'Cargando contenido...',
      empty: 'Aún no hay repositorios públicos — pronto habrá.',
      error: 'No se pudieron cargar los repositorios. Vuelve más tarde.',
      codewarsError: 'No se pudieron cargar las estadísticas de Codewars. Vuelve más tarde.',
      viewOnGithub: 'Ver en GitHub',
      codewarsCompleted: 'Completados',
      codewarsAttempted: 'Intentados',
      codewarsLanguages: 'Lenguajes',
      codewarsProfile: 'Ver perfil',
    },
    contact: {
      title: 'Contacto',
      // TODO(es): pending Spanish — English placeholder.
      lead: 'Open to internships and new opportunities. No forms, no funnels — an email works fine.',
    },
    blog: {
      title: 'Blog',
      subtitle: 'Notas sobre frontend, Linux y lo que voy aprendiendo mientras construyo.',
      readMore: 'Leer artículo',
      loading: 'Cargando artículo...',
      empty: 'Aún no hay artículos en este idioma.',
      error: 'No se pudieron cargar los artículos. Intenta más tarde.',
      backToBlog: 'Volver al blog',
      notFound: 'No se encontró el artículo.',
      publishedOn: 'Publicado el',
      minutesToRead: 'min de lectura',
    },
    notFound: {
      title: 'Página no encontrada',
      backHome: 'Volver al inicio',
    },
    footer: {
      builtWith: 'Hecho con Angular',
    },
  },
};
