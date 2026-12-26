import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../service/auth-service';

@Component({
  selector: 'app-reset-password',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.html'
})
export class ResetPassword implements OnInit {
  token = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  loading = false;
  error = '';
  done = false;
  doneMessage = '';

  constructor(private route: ActivatedRoute, private authService: AuthService) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (!this.token) {
      this.error = 'This reset link is missing its token. Please request a new link.';
    }
  }

  get passwordStrength(): number {
    const p = this.password;
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }

  get strengthLabel(): string {
    return ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][this.passwordStrength] || '';
  }

  get strengthColor(): string {
    return ['', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400', 'bg-emerald-500'][this.passwordStrength] || '';
  }

  onSubmit(): void {
    this.error = '';

    if (!this.token) {
      this.error = 'This reset link is missing its token. Please request a new link.';
      return;
    }
    if (!this.password || !this.confirmPassword) {
      this.error = 'Please fill in both password fields.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters.';
      return;
    }
    if (!/\d/.test(this.password)) {
      this.error = 'Password must contain at least one number.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.authService.resetPassword(this.token, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        this.done = true;
        this.doneMessage = res.message || 'Password reset successful. Please log in with your new password.';
      },
      error: (err) => {
        this.loading = false;
        this.error = err.message || 'Invalid or expired reset token.';
      }
    });
  }
}
