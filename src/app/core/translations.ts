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
      subtitle: 'Computer Science Student',
      viewWork: 'View my work',
      contactMe: 'Get in touch',
    },
    about: {
      title: 'About',
      p1: "I'm a Computer Science student, mainly focused on system administration, but lately I've been exploring frontend development with Angular and actually enjoying it.",
      p2: 'I like things that are simple and work well. This site is somewhere between a portfolio, a playground, and an ongoing experiment.',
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
      lead: "Feel free to reach out. I'm always open to new opportunities and conversations.",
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
      subtitle: 'Estudiante de Ingeniería de Sistemas',
      viewWork: 'Ver mi trabajo',
      contactMe: 'Contáctame',
    },
    about: {
      title: 'Sobre mí',
      p1: 'Soy estudiante de Ingeniería de Sistemas, principalmente enfocado en administración de sistemas, pero últimamente he estado explorando el desarrollo frontend con Angular y la verdad me está gustando.',
      p2: 'Me gustan las cosas simples que funcionan bien. Este sitio es algo entre portafolio, laboratorio y experimento en curso.',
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
      lead: 'No dudes en escribirme. Siempre estoy abierto a nuevas oportunidades y conversaciones.',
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
