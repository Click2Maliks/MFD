import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Contact page: form with local validation plus channel cards. */
@Component({
  selector: 'investor-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  styles: [
    `
      .field + .field {
        margin-top: 16px;
      }
      .auth-error {
        margin-top: 16px;
      }
      form .btn {
        margin-top: 20px;
      }
      form p.small {
        margin-top: 10px;
      }
    `,
  ],
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  protected name = '';
  protected email = '';
  protected topic = 'Start investing';
  protected message = '';
  protected readonly submitted = signal(false);
  protected readonly error = signal('');

  protected onName(event: Event): void {
    this.name = (event.target as HTMLInputElement).value;
  }

  protected onEmail(event: Event): void {
    this.email = (event.target as HTMLInputElement).value;
  }

  protected onTopic(event: Event): void {
    this.topic = (event.target as HTMLSelectElement).value;
  }

  protected onMessage(event: Event): void {
    this.message = (event.target as HTMLTextAreaElement).value;
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.name.trim().length < 2) {
      this.error.set('Please tell us your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.error.set('Please enter a valid email address.');
      return;
    }
    if (this.message.trim().length < 10) {
      this.error.set('Please add a few details so we can help you properly.');
      return;
    }
    this.error.set('');
    this.submitted.set(true);
  }
}
