import { Component, OnInit, OnDestroy, ViewChild, ElementRef, signal } from '@angular/core';

@Component({
  selector: 'app-cursor',
  imports: [],
  templateUrl: './cursor.html',
  styleUrl: './cursor.scss',
})
export class Cursor implements OnInit, OnDestroy {
  @ViewChild('dot', { static: true }) dotRef!: ElementRef<HTMLDivElement>;
  @ViewChild('ring', { static: true }) ringRef!: ElementRef<HTMLDivElement>;

  hovering = signal(false);
  visible = signal(false);

  private onMouseMove = (e: MouseEvent): void => {
    const { clientX: x, clientY: y } = e;

    if (!this.visible()) this.visible.set(true);

    this.dotRef.nativeElement.style.transform = `translate(${x - 3}px, ${y - 3}px)`;
    this.ringRef.nativeElement.style.transform = `translate(${x - 14}px, ${y - 14}px)`;

    const target = e.target as Element;
    this.hovering.set(!!target.closest('a, button, mat-card'));
  };

  private onMouseLeave = (e: MouseEvent): void => {
    if (!e.relatedTarget) this.visible.set(false);
  };

  ngOnInit(): void {
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseleave', this.onMouseLeave);
  }

  ngOnDestroy(): void {
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseleave', this.onMouseLeave);
  }
}
