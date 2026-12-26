import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../service/auth-service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  showConfirm = false;
  loading = false;
  error = '';
  step = 1;
  emailSent = true;
 
  perks = [
    'Exclusive member-only discounts',
    'Early access to new collections',
    'Free shipping on first order',
    'Wishlist & order tracking',
  ];
 
  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isLoggedIn) this.router.navigate(['/']);
  }
 
  get passwordStrength(): number {
    const p = this.password;
    let score = 0;
    if (p.length >= 6)            score++;
    if (p.length >= 10)           score++;
    if (/[A-Z]/.test(p))         score++;
    if (/\d/.test(p))            score++;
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
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error = 'Please fill in all fields.'; return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.'; return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters.'; return;
    }
    if (!/\d/.test(this.password)) {
      this.error = 'Password must contain at least one number.'; return;
    }
 
    this.loading = true;
    this.authService.register(this.name, this.email, this.password).subscribe({
      next: (res) => { this.loading = false; this.emailSent = res.emailSent !== false; this.step = 2; },
      error: (err) => { this.loading = false; this.error = err.message; }
    });
  }
}
