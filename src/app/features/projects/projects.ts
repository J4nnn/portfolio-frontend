import { Component, inject, signal, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GithubService, GithubRepo } from '../../core/github.service';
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
  readonly t = inject(I18nService).t;

  repos = signal<GithubRepo[]>([]);
  loading = signal(true);
  error = signal(false);

  ngOnInit(): void {
    this.github.getRepos().subscribe({
      next: data => {
        this.repos.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
