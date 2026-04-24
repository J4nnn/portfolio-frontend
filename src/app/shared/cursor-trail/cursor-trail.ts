import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';

interface TimedPoint {
  x: number;
  y: number;
  t: number;
}

@Component({
  selector: 'app-cursor-trail',
  templateUrl: './cursor-trail.html',
  styleUrl: './cursor-trail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CursorTrail implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly trailMs = 260;
  private points: TimedPoint[] = [];
  private rafId = 0;

  readonly pathString = signal('');

  ngOnInit(): void {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onMove = (e: MouseEvent) => {
      this.points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    };

    const tick = () => {
      const now = performance.now();
      this.points = this.points.filter((p) => now - p.t < this.trailMs);
      this.pathString.set(this.points.map((p) => `${p.x},${p.y}`).join(' '));
      this.rafId = requestAnimationFrame(tick);
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    this.rafId = requestAnimationFrame(tick);

    this.destroyRef.onDestroy(() => {
      document.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(this.rafId);
    });
  }
}
