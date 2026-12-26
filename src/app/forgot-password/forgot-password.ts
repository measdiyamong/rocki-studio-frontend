import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../service/auth-service';

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {
  email = '';
  loading = false;
  error = '';
  emailSent = true;
  step = 1; // 1 = form, 2 = email sent
 
  steps = [
    { title: 'Enter your email',      desc: 'The one linked to your ROCKIE account' },
    { title: 'Check your inbox',      desc: 'We send a secure link instantly' },
    { title: 'Create a new password', desc: 'Link expires in 1 hour' },
  ];
 
  constructor(private authService: AuthService) {}
 
  onSubmit(): void {
    this.error = '';
 
    if (!this.email) {
      this.error = 'Please enter your email address.';
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.error = 'Please enter a valid email address.';
      return;
    }
 
    this.loading = true;
    this.authService.forgotPassword(this.email).subscribe({
      next: (res) => {
        this.loading = false;
        this.emailSent = res.emailSent !== false;
        this.step = 2;
      },
      error: (err) => {
        this.loading = false;
        this.error = err.message;
      }
    });
  }
 
  tryAgain(): void {
    this.step = 1;
    this.email = '';
    this.error = '';
  }
}
