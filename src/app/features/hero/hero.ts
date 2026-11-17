import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiIcon } from '@taiga-ui/core';
import { TuiAvatar, TuiAvatarOutline } from '@taiga-ui/kit';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { HERO_I18N } from './hero.i18n';

/** Top of the home page: the page's only <h1>, intro, portrait and calls to action. */
@Component({
  selector: 'app-hero',
  imports: [RouterLink, TuiAvatar, TuiAvatarOutline, TuiButton, TuiIcon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private readonly i18n = inject(I18nService);
  protected readonly text = this.i18n.localize(HERO_I18N);
  protected readonly home = computed(() => this.i18n.pathFor(this.i18n.lang()));

  protected readonly name = SITE_CONFIG.authorName;
  protected readonly githubUrl = SITE_CONFIG.githubUrl;
  protected readonly linkedinUrl = SITE_CONFIG.linkedinUrl;
}
