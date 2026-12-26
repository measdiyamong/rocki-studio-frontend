import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
}

export interface AuthResponse {
  message: string;
  accessToken?: string;
  user?: User;
  emailSent?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private getStoredUser(): User | null {
    try {
      const u = localStorage.getItem('rockie_user');
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  }

  get currentUser(): User | null { return this.currentUserSubject.value; }
  get isLoggedIn(): boolean { return !!this.currentUser && !!localStorage.getItem('rockie_token'); }
  get isAdmin(): boolean { return this.currentUser?.role === 'admin'; }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { name, email, password })
      .pipe(catchError(this.handleError));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }, { withCredentials: true })
      .pipe(
        tap(res => {
          if (res.accessToken) localStorage.setItem('rockie_token', res.accessToken);
          if (res.user) {
            localStorage.setItem('rockie_user', JSON.stringify(res.user));
            this.currentUserSubject.next(res.user);
          }
        }),
        catchError(this.handleError)
      );
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .subscribe({ complete: () => this.clearSession(), error: () => this.clearSession() });
  }

  refreshToken(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/refresh-token`, {}, { withCredentials: true })
      .pipe(tap(res => localStorage.setItem('rockie_token', res.accessToken)));
  }

  forgotPassword(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/forgot-password`, { email })
      .pipe(catchError(this.handleError));
  }

  verifyEmail(token: string): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.apiUrl}/verify-email`, { params: { token } })
      .pipe(catchError(this.handleError));
  }

  resetPassword(token: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/reset-password`, { password }, { params: { token } })
      .pipe(catchError(this.handleError));
  }

  getToken(): string | null { return localStorage.getItem('rockie_token'); }

  private clearSession(): void {
    localStorage.removeItem('rockie_token');
    localStorage.removeItem('rockie_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  private handleError(err: any): Observable<never> {
    const message = err?.error?.message || err?.error?.errors?.[0]?.msg || 'Something went wrong';
    return throwError(() => new Error(message));
  }
}
