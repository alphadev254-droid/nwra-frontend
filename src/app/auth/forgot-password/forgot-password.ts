import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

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

  onSubmit(): void {
    if (this.email) {
      this.isLoading = true;
      
      // Simulate sending email
      setTimeout(() => {
        this.isLoading = false;
        this.emailSent = true;
      }, 2000);
    }
  }
}
