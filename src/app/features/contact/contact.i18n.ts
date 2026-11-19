import { AppLang } from '../../core/translations';

export interface ContactText {
  title: string;
  invitation: string;
  /** Accessible name of the mailto link; the visible label is the address itself. */
  emailLabel: string;
  copy: string;
  copied: string;
  copyFailed: string;
  /** Suffix read by screen readers on links that open a new tab. */
  newTab: string;
  linkedin: string;
  github: string;
}

export const CONTACT_I18N: Record<AppLang, ContactText> = {
  en: {
    title: 'Contact',
    invitation:
      'Have a role, a project or an idea in mind? Drop me a line and I’ll get back to you.',
    emailLabel: 'Send me an email',
    copy: 'Copy email',
    copied: 'Copied!',
    copyFailed: 'Could not copy the address',
    newTab: '(opens in a new tab)',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  es: {
    title: 'Contacto',
    invitation:
      '¿Tienes una oferta, un proyecto o una idea entre manos? Escríbeme y te respondo pronto.',
    emailLabel: 'Envíame un correo',
    copy: 'Copiar correo',
    copied: '¡Copiado!',
    copyFailed: 'No se pudo copiar la dirección',
    newTab: '(se abre en una pestaña nueva)',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
};
