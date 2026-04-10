import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { RevealDirective } from '../../shared/reveal.directive';

// TODO: replace with your real email address
const CONTACT_EMAIL = 'your@email.com';

type SubmitState = 'idle' | 'success';

@Component({
  selector: 'app-contact',
  imports: [
    ReactiveFormsModule,
    RevealDirective,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly fb  = inject(FormBuilder);
  private readonly doc = inject(DOCUMENT);

  protected readonly form = this.fb.group({
    name:    ['', [Validators.required, Validators.minLength(2)]],
    email:   ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected readonly submitState = signal<SubmitState>('idle');
  protected readonly submitted   = computed(() => this.submitState() === 'success');

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, message } = this.form.getRawValue();

    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body    = encodeURIComponent(
      `Name:    ${name}\nEmail:   ${email}\n\nMessage:\n${message}`,
    );

    this.doc.defaultView?.open(
      `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`,
    );

    this.submitState.set('success');
    this.form.reset();
  }

  protected resetForm(): void {
    this.submitState.set('idle');
  }
}
