import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss'
})
export class ResetPassword {
  passwords = {
    newPassword: '',
    confirmPassword: ''
  };

  isLoading = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(private router: Router) {}

  toggleNewPassword(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  navigateToLogin(): void {
    window.location.href = '/auth/login';
  }

  onSubmit(): void {
    if (this.passwords.newPassword && this.passwords.confirmPassword) {
      if (this.passwords.newPassword === this.passwords.confirmPassword) {
        this.isLoading = true;

        // Simulate password reset
        setTimeout(() => {
          this.isLoading = false;
          // Navigate to login after successful reset
          window.location.href = '/auth/login';
        }, 2000);
      }
    }
  }
}
