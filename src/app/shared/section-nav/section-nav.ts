import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SectionNavService } from '../../core/section-nav.service';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'app-section-nav',
  imports: [MatIconModule],
  templateUrl: './section-nav.html',
  styleUrl: './section-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionNav {
  protected readonly nav = inject(SectionNavService);
  private readonly i18n = inject(I18nService);

  protected readonly sections = computed(() => {
    const t = this.i18n.t();
    return [
      { id: 'hero',     label: t.nav.home,      icon: 'home' },
      { id: 'about',    label: t.about.title,   icon: 'person' },
      { id: 'skills',   label: t.skills.title,  icon: 'build' },
      { id: 'projects', label: t.labs.title,    icon: 'terminal' },
      { id: 'contact',  label: t.contact.title, icon: 'mail' },
    ];
  });
}
