import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';
import { AuthService } from '../../shared/services/auth.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss'
})
export class ForgotPassword {
  email = '';
  isLoading = false;
  emailSent = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  navigateToLogin(): void {
    window.location.href = '/auth/login';
  }

  async onSubmit(): Promise<void> {
    if (this.email) {
      this.isLoading = true;
      this.errorMessage = '';

      try {
        // Call backend API to request password reset
        await this.authService.requestPasswordReset(this.email);
        this.emailSent = true;
        this.notificationService.coreSuccess(
          'Success',
          'Password reset instructions have been sent to your email address.'
        );
      } catch (error: any) {
        console.error('Password reset request failed:', error);
        this.errorMessage = error?.error?.message || 'Failed to send password reset email. Please check the email address and try again.';
        this.notificationService.coreError(
          'Error',
          this.errorMessage
        );
      } finally {
        this.isLoading = false;
      }
    }
  }
}
