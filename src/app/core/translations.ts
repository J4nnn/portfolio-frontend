export interface Translations {
  navbar: {
    about: string;
    labs: string;
    contact: string;
  };
  hero: {
    greeting: string;
    subtitle: string;
    viewWork: string;
    contactMe: string;
  };
  about: {
    title: string;
    p1: string;
    p2: string;
  };
  labs: {
    title: string;
    empty: string;
    error: string;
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
}

export const translations: Record<'en' | 'es', Translations> = {
  en: {
    navbar: {
      about: 'About',
      labs: 'Labs',
      contact: 'Contact',
    },
    hero: {
      greeting: "Hi, I'm",
      subtitle: 'Systems Engineering Student & Frontend Developer',
      viewWork: 'View my work',
      contactMe: 'Contact me',
    },
    about: {
      title: 'About',
      p1: "I'm a Systems Engineering student with a strong interest in how software and infrastructure work together. I have hands-on experience with Linux, Docker, and systems administration — and I'm currently channeling that foundation into frontend development with Angular.",
      p2: 'I enjoy building interfaces that are clean, functional, and well-crafted. Whether configuring a server or designing a component, I care about understanding the full picture.',
    },
    labs: {
      title: 'Labs',
      empty: 'No public repositories yet — stay tuned.',
      error: 'Could not load repositories. Check back later.',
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
  },
  es: {
    navbar: {
      about: 'Sobre mí',
      labs: 'Labs',
      contact: 'Contacto',
    },
    hero: {
      greeting: 'Hola, soy',
      subtitle: 'Estudiante de Ingeniería de Sistemas & Desarrollador Frontend',
      viewWork: 'Ver mi trabajo',
      contactMe: 'Contáctame',
    },
    about: {
      title: 'Sobre mí',
      p1: 'Soy estudiante de Ingeniería de Sistemas con fuerte interés en cómo el software y la infraestructura trabajan juntos. Tengo experiencia práctica con Linux, Docker y administración de sistemas — y actualmente estoy canalizando esa base hacia el desarrollo frontend con Angular.',
      p2: 'Disfruto construir interfaces limpias, funcionales y bien elaboradas. Ya sea configurando un servidor o diseñando un componente, me importa entender el panorama completo.',
    },
    labs: {
      title: 'Labs',
      empty: 'Aún no hay repositorios públicos — pronto habrá.',
      error: 'No se pudieron cargar los repositorios. Vuelve más tarde.',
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
  },
};
