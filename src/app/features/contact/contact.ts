import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { RevealDirective } from '../../shared/reveal.directive';

// TODO: replace with your real email address
const CONTACT_EMAIL = 'your@email.com';

// The form can be in one of these states:
// - idle:    waiting for user input
// - success: form submitted successfully
type SubmitState = 'idle' | 'success';

@Component({
  selector: 'app-contact',
  imports: [
    ReactiveFormsModule,  // enables formGroup / formControlName directives
    MatFormFieldModule,   // <mat-form-field>, <mat-label>, <mat-error>
    MatInputModule,       // matInput directive
    MatButtonModule,      // mat-flat-button, mat-icon-button
    MatIconModule,        // <mat-icon>
    RevealDirective,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  // inject(FormBuilder) is the modern alternative to constructor injection.
  // FormBuilder gives us a convenient way to build reactive form groups.
  private readonly fb  = inject(FormBuilder);
  private readonly doc = inject(DOCUMENT); // SSR-safe alternative to `document`

  // The reactive form model. Each key matches a formControlName in the template.
  protected readonly form = this.fb.group({
    name:    ['', [Validators.required, Validators.minLength(2)]],
    email:   ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  // Signal tracking the current submit state
  protected readonly submitState = signal<SubmitState>('idle');

  // computed() derives a boolean from submitState — the template reads this
  // to decide whether to show the success message or the form.
  protected readonly submitted = computed(() => this.submitState() === 'success');

  protected onSubmit(): void {
    // If any field is invalid, mark them all as touched so error messages appear
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // getRawValue() returns a fully-typed object (unlike .value which has nulls)
    const { name, email, message } = this.form.getRawValue();

    // Build a mailto: link with pre-filled subject and body.
    // This is the no-backend fallback — replace this block with an HttpClient
    // call to POST /api/contact once you have a backend running.
    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body    = encodeURIComponent(
      `Name:    ${name}\nEmail:   ${email}\n\nMessage:\n${message}`,
    );

    // Use doc.defaultView (= window) instead of window directly — this is
    // null on the server during SSR, so the guard prevents a crash.
    this.doc.defaultView?.open(
      `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`,
    );

    this.submitState.set('success');
    this.form.reset();
  }

  // Lets the user send another message after seeing the success screen
  protected resetForm(): void {
    this.submitState.set('idle');
  }
}
