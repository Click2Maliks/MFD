import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Mobile + OTP sign-in demo flow (no real authentication yet). */
@Component({
  selector: 'investor-signin',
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
      .btn {
        margin-top: 20px;
      }
    `,
  ],
  templateUrl: './signin.component.html',
})
export class SigninComponent {
  protected readonly step = signal<1 | 2 | 3>(1);
  protected mobile = '';
  protected otp = '';
  protected readonly error = signal('');

  protected onMobile(event: Event): void {
    this.mobile = (event.target as HTMLInputElement).value;
  }

  protected onOtp(event: Event): void {
    this.otp = (event.target as HTMLInputElement).value;
  }

  protected sendOtp(): void {
    const digits = this.mobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      this.error.set('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    this.error.set('');
    this.step.set(2);
  }

  protected verifyOtp(): void {
    if (this.otp.replace(/\D/g, '').length !== 6) {
      this.error.set('Enter the 6-digit OTP to continue.');
      return;
    }
    this.error.set('');
    this.step.set(3);
  }

  protected backToMobile(): void {
    this.error.set('');
    this.step.set(1);
  }
}
