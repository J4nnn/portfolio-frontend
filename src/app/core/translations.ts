export interface Translations {
  nav: {
    home: string;
  };
  navbar: {
    about: string;
    experience: string;
    skills: string;
    labs: string;
    blog: string;
    contact: string;
    toggleLanguage: string;
    switchToLightMode: string;
    switchToDarkMode: string;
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
  experience: {
    title: string;
    subtitle: string;
    present: string;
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
    fallbackNotice: string;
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
    postNavigation: string;
    previousPost: string;
    nextPost: string;
  };
  notFound: {
    title: string;
    backHome: string;
  };
  footer: {
    builtWith: string;
  };
  routeTransition: {
    loading: string;
  };
  a11y: {
    skipToContent: string;
    opensInNewTab: string;
  };
}

export type AppLang = 'en' | 'es';

export const translations: Record<AppLang, Translations> = {
  en: {
    nav: { home: 'Home' },
    navbar: {
      about: 'About',
      experience: 'Experience',
      skills: 'Skills',
      labs: 'Labs',
      blog: 'Blog',
      contact: 'Contact',
      toggleLanguage: 'Switch to Spanish',
      switchToLightMode: 'Switch to light mode',
      switchToDarkMode: 'Switch to dark mode',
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
    experience: {
      title: 'Experience',
      subtitle: 'My journey through software engineering, research projects, and academia.',
      present: 'Present',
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
      fallbackNotice: 'Showing a curated selection while live data is unavailable.',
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
      postNavigation: 'Post navigation',
      previousPost: 'Previous post',
      nextPost: 'Next post',
    },
    notFound: {
      title: 'Page not found',
      backHome: 'Back home',
    },
    footer: {
      builtWith: 'Built with Angular',
    },
    routeTransition: {
      loading: 'Loading page',
    },
    a11y: {
      skipToContent: 'Skip to main content',
      opensInNewTab: '(opens in a new tab)',
    },
  },
  es: {
    nav: { home: 'Inicio' },
    navbar: {
      about: 'Sobre mí',
      experience: 'Experiencia',
      skills: 'Skills',
      labs: 'Labs',
      blog: 'Blog',
      contact: 'Contacto',
      toggleLanguage: 'Cambiar a inglés',
      switchToLightMode: 'Cambiar a modo claro',
      switchToDarkMode: 'Cambiar a modo oscuro',
    },
    hero: {
      greeting: 'Hola, soy',
      username: '@J4nn',
      subtitle:
        'Estudiante de Ciencias de la Computación en la UIS, trabajando cerca del punto de encuentro entre los sistemas y la web.',
      viewWork: 'Ver mi trabajo',
      contactMe: 'Contáctame',
    },
    about: {
      title: 'Sobre mí',
      p1: 'Soy estudiante de Ciencias de la Computación en la UIS, en Bucaramanga, y me gradúo en 2027. Estoy haciendo mi tesis con el grupo de investigación CALUMET: diseñando el módulo Drive para COMA, su plataforma de comunidad académica. Es la capa orientada al usuario sobre un módulo de almacenamiento de archivos ya existente — subida, exploración, roles y permisos —, una pieza de una reconstrucción más grande que reemplaza un sistema legado en JSP por un monolito modular. Está en fase de diseño: planteamiento del problema y arquitectura, todavía sin implementación.',
      p2: 'Además de la carrera, trabajo medio tiempo como desarrollador frontend y asistente de QA. Me gusta entender las capas sobre las que construyo — en mi C++ siempre escribo std:: de forma explícita porque quiero saber de dónde viene cada nombre. Sistema operativo de cabecera: Fedora.',
    },
    experience: {
      title: 'Experiencia',
      subtitle: 'Mi trayectoria en ingeniería de software, proyectos de investigación y academia.',
      present: 'Presente',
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
      fallbackNotice:
        'Mostrando una selección destacada mientras los datos en vivo no están disponibles.',
    },
    contact: {
      title: 'Contacto',
      lead: 'Abierto a pasantías y nuevas oportunidades. Sin formularios ni rodeos — un correo basta.',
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
      postNavigation: 'Navegación de artículos',
      previousPost: 'Artículo anterior',
      nextPost: 'Artículo siguiente',
    },
    notFound: {
      title: 'Página no encontrada',
      backHome: 'Volver al inicio',
    },
    footer: {
      builtWith: 'Hecho con Angular',
    },
    routeTransition: {
      loading: 'Cargando página',
    },
    a11y: {
      skipToContent: 'Saltar al contenido principal',
      opensInNewTab: '(se abre en una nueva pestaña)',
    },
  },
};
