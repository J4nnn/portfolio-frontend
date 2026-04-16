import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { FadeIn } from '../../shared/fade-in.directive';

@Component({
  selector: 'app-hero',
  imports: [MatButtonModule, MatIconModule, FadeIn],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements OnInit, OnDestroy {
  readonly t = inject(I18nService).t;
  private readonly fullName = 'Janer Vega';
  private readonly typingSpeed = 100;
  private readonly startDelay = 600;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  displayedName = signal('');
  showCursor = signal(true);

  ngOnInit(): void {
    this.timeoutId = setTimeout(() => this.type(0), this.startDelay);
  }

  ngOnDestroy(): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
  }

  private type(index: number): void {
    if (index <= this.fullName.length) {
      this.displayedName.set(this.fullName.slice(0, index));
      this.timeoutId = setTimeout(() => this.type(index + 1), this.typingSpeed);
    }
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
