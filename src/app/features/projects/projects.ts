import { Component, inject, signal, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GithubService, GithubRepo } from '../../core/github.service';
import { CodewarsService, CodewarsStats } from '../../core/codewars.service';
import { I18nService } from '../../core/i18n.service';
import { FadeIn } from '../../shared/fade-in.directive';

@Component({
  selector: 'app-projects',
  imports: [MatCardModule, MatChipsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, FadeIn],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects implements OnInit {
  private readonly github = inject(GithubService);
  private readonly codewars = inject(CodewarsService);
  readonly t = inject(I18nService).t;

  repos = signal<GithubRepo[]>([]);
  reposLoading = signal(true);
  reposError = signal(false);

  cwStats = signal<CodewarsStats | null>(null);
  cwLoading = signal(true);
  cwError = signal(false);

  ngOnInit(): void {
    this.github.getRepos().subscribe({
      next: data => { this.repos.set(data); this.reposLoading.set(false); },
      error: () => { this.reposError.set(true); this.reposLoading.set(false); },
    });

    this.codewars.getStats().subscribe({
      next: data => { this.cwStats.set(data); this.cwLoading.set(false); },
      error: (err) => { console.error('Codewars error:', err); this.cwError.set(true); this.cwLoading.set(false); },
    });
  }
}
