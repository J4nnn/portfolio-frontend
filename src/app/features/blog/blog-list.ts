import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { toObservable } from '@angular/core/rxjs-interop';
import { BlogPostMeta, BlogService } from '../../core/blog.service';
import { I18nService } from '../../core/i18n.service';

interface BlogListVm {
  status: 'loading' | 'ready' | 'error';
  posts: BlogPostMeta[];
}

@Component({
  selector: 'app-blog-list',
  imports: [AsyncPipe, DatePipe, RouterLink, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './blog-list.html',
  styleUrl: './blog-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogList {
  private readonly blog = inject(BlogService);
  private readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;

  readonly vm$: Observable<BlogListVm> = toObservable(this.i18n.currentLang).pipe(
    switchMap((lang) =>
      this.blog.getPostsByLang(lang).pipe(
        switchMap((posts) => (posts.length > 0 ? of(posts) : this.blog.getPosts())),
        map((posts) => ({ status: 'ready' as const, posts })),
        startWith({ status: 'loading' as const, posts: [] as BlogPostMeta[] }),
        catchError((err) => {
          console.error('Blog list error:', err);
          return of({ status: 'error' as const, posts: [] as BlogPostMeta[] });
        }),
      ),
    ),
  );
}
