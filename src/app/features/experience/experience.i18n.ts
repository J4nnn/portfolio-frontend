import { AppLang } from '../../core/translations';

export interface ExperienceText {
  title: string;
  dateSeparator: string;
  roles: readonly {
    id: string;
    title: string;
    organization: string;
    start: string;
    startDate: string;
    end: string;
    endDate: string | null;
    description: string;
    tags: readonly string[];
  }[];
}

export const EXPERIENCE_I18N: Record<AppLang, ExperienceText> = {
  en: {
    title: 'Experience',
    dateSeparator: '–',
    roles: [
      {
        id: 'web-dev',
        title: 'Web Developer',
        organization: 'Bicicletas Milán',
        start: 'Dec 2026',
        startDate: '2026-12',
        end: 'Present',
        endDate: null,
        description:
          'Developing and maintaining web applications and custom Odoo modules using Python, PostgreSQL, and JavaScript.',
        tags: ['Python', 'PostgreSQL', 'JavaScript', 'Odoo'],
      },
      {
        id: 'qa',
        title: 'QA Analyst',
        organization: 'Universidad Industrial de Santander',
        start: 'Sep 2026',
        startDate: '2026-09',
        end: 'Dec 2026',
        endDate: '2026-12',
        description:
          'Designed and executed test cases, identified and tracked bugs, and validated features in institutional information systems to improve software quality and stability.',
        tags: ['QA', 'Testing'],
      },
      {
        id: 'frontend',
        title: 'Front-end Developer',
        organization: 'Universidad Industrial de Santander',
        start: 'Feb 2026',
        startDate: '2026-02',
        end: 'Aug 2026',
        endDate: '2026-08',
        description:
          'Contributed to the development of information systems for the organization’s human resources processes using Angular.',
        tags: ['Angular'],
      },
      {
        id: 'systems',
        title: 'Systems Administrator',
        organization: 'Universidad Industrial de Santander',
        start: 'Feb 2024',
        startDate: '2024-02',
        end: 'May 2024',
        endDate: '2024-05',
        description:
          'Researched a private cloud infrastructure architecture based on OpenStack on Ubuntu to manage virtual machines for university students and faculty.',
        tags: ['OpenStack', 'Ubuntu'],
      },
    ],
  },
  es: {
    title: 'Experiencia',
    dateSeparator: '–',
    roles: [
      {
        id: 'web-dev',
        title: 'Desarrollador Web',
        organization: 'Bicicletas Milán',
        start: 'Dic 2026',
        startDate: '2026-12',
        end: 'Actualidad',
        endDate: null,
        description:
          'Desarrollo y mantenimiento de aplicaciones web y módulos personalizados de Odoo utilizando Python, PostgreSQL y JavaScript.',
        tags: ['Python', 'PostgreSQL', 'JavaScript', 'Odoo'],
      },
      {
        id: 'qa',
        title: 'Analista QA',
        organization: 'Universidad Industrial de Santander',
        start: 'Sep 2026',
        startDate: '2026-09',
        end: 'Dic 2026',
        endDate: '2026-12',
        description:
          'Diseño y ejecución de casos de prueba, identificación y seguimiento de errores, y validación de funcionalidades en sistemas de información institucionales, contribuyendo a la calidad y estabilidad del software.',
        tags: ['QA', 'Pruebas'],
      },
      {
        id: 'frontend',
        title: 'Desarrollador Front-end',
        organization: 'Universidad Industrial de Santander',
        start: 'Feb 2026',
        startDate: '2026-02',
        end: 'Ago 2026',
        endDate: '2026-08',
        description:
          'Participé en el desarrollo de los sistemas de información para la gestión de procesos de recursos humanos de la organización utilizando Angular.',
        tags: ['Angular'],
      },
      {
        id: 'systems',
        title: 'Administrador de Sistemas',
        organization: 'Universidad Industrial de Santander',
        start: 'Feb 2024',
        startDate: '2024-02',
        end: 'May 2024',
        endDate: '2024-05',
        description:
          'Investigué una arquitectura de infraestructura privada en la nube basada en OpenStack sobre Ubuntu, orientada a la gestión de máquinas virtuales para estudiantes y docentes de la universidad.',
        tags: ['OpenStack', 'Ubuntu'],
      },
    ],
  },
};
