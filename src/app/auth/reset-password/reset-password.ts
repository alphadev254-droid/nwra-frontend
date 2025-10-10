import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';
import { AuthService } from '../../shared/services/auth.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss'
})
export class ResetPassword implements OnInit {
  passwords = {
    newPassword: '',
    confirmPassword: ''
  };

  isLoading = false;
  showNewPassword = false;
  showConfirmPassword = false;
  token: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  async ngOnInit(): Promise<void> {
    // Get token from URL query params
    this.token = this.route.snapshot.queryParamMap.get('token');
    if (!this.token) {
      this.notificationService.coreError('Error', 'Invalid password reset link');
      this.router.navigate(['/auth/forgot-password']);
      return;
    }

    // Validate token with backend before showing the page
    this.isLoading = true;
    try {
      const validation = await this.authService.verifyResetToken(this.token);
      if (!validation.valid) {
        this.notificationService.coreError('Error', validation.message || 'Invalid or expired reset link');
        this.router.navigate(['/auth/forgot-password']);
      }
    } catch (error: any) {
      console.error('Token validation failed:', error);
      const errorMessage = error?.error?.message || 'Invalid or expired reset link. Please request a new one.';
      this.notificationService.coreError('Error', errorMessage);
      this.router.navigate(['/auth/forgot-password']);
    } finally {
      this.isLoading = false;
    }
  }

  toggleNewPassword(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  navigateToLogin(): void {
    window.location.href = '/auth/login';
  }

  async onSubmit(): Promise<void> {
    if (!this.token) {
      this.notificationService.coreError('Error', 'Invalid reset token');
      return;
    }

    if (this.passwords.newPassword && this.passwords.confirmPassword) {
      if (this.passwords.newPassword !== this.passwords.confirmPassword) {
        this.notificationService.coreError('Error', 'Passwords do not match');
        return;
      }

      // Validate password strength (minimum 8 characters, uppercase, lowercase, number)
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(this.passwords.newPassword)) {
        this.notificationService.coreError(
          'Error',
          'Password must be at least 8 characters long and contain uppercase, lowercase, and number'
        );
        return;
      }

      this.isLoading = true;

      try {
        // Call backend API to reset password
        await this.authService.passwordReset(
          '', // email not needed, token contains user info
          this.token,
          this.passwords.newPassword,
          this.passwords.confirmPassword
        );

        this.notificationService.coreSuccess(
          'Success',
          'Password reset successfully! Please login with your new password.'
        );

        // Navigate to login after successful reset
        setTimeout(() => {
          window.location.href = '/auth/login';
        }, 2000);
      } catch (error: any) {
        console.error('Password reset failed:', error);
        const errorMessage = error?.error?.message || 'Failed to reset password. Please try again or request a new reset link.';
        this.notificationService.coreError('Error', errorMessage);
      } finally {
        this.isLoading = false;
      }
    }
  }
}
