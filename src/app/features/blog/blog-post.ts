import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Meta, Title } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';
import { BlogPost as BlogPostModel, BlogService } from '../../core/blog.service';
import { I18nService } from '../../core/i18n.service';

interface BlogPostVm {
  status: 'loading' | 'ready' | 'not_found' | 'error';
  post: BlogPostModel | null;
}

@Component({
  selector: 'app-blog-post',
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './blog-post.html',
  styleUrl: './blog-post.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogPost {
  private readonly route = inject(ActivatedRoute);
  private readonly blog = inject(BlogService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;

  readonly vm$: Observable<BlogPostVm> = this.route.paramMap.pipe(
    map((params) => params.get('slug')),
    switchMap((slug) => {
      if (!slug) return of({ status: 'not_found' as const, post: null });
      return this.blog.getPostBySlug(slug).pipe(
        map((post) => (post ? { status: 'ready' as const, post } : { status: 'not_found' as const, post: null })),
        startWith({ status: 'loading' as const, post: null }),
        catchError((err) => {
          console.error('Blog post error:', err);
          return of({ status: 'error' as const, post: null });
        }),
      );
    }),
    tap((vm) => {
      if (vm.status === 'ready' && vm.post) this.applySeo(vm.post);
      if (vm.status === 'not_found') this.title.setTitle(`${this.t().blog.title} | J4nn`);
    }),
  );

  private applySeo(post: BlogPostModel): void {
    const pageTitle = `${post.title} | J4nn`;
    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: post.summary });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: post.summary });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
  }
}
