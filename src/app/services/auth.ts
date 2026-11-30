import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
// import { API_URL } from '../api.config';
import { LoginRequest, LoginResponse, RegisterRequest, SessionUser } from '../models/auth';
import { API_URL } from '../features/api.config';

const TOKEN_KEY = 'es_token';
const USER_KEY = 'es_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));

  private _user = signal<SessionUser | null>(this.readUser());
  readonly user = this._user.asReadonly();

  get token(): string | null {
    return this.browser ? localStorage.getItem(TOKEN_KEY) : null;
  }

  /** true only when a token exists AND it is not expired */
  isLoggedIn(): boolean {
    const t = this.token;
    if (!t) return false;
    try {
      const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  login(body: LoginRequest) {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, body).pipe(
      tap(res => {
        const user: SessionUser = { fullName: res.fullName, email: res.email, profileImage: res.profileImage };
        if (this.browser) {
          localStorage.setItem(TOKEN_KEY, res.token);
          localStorage.setItem(USER_KEY, JSON.stringify(user));
        }
        this._user.set(user);
      })
    );
  }

  register(body: RegisterRequest) {
    return this.http.post<{ message: string }>(`${API_URL}/auth/register`, body);
  }

  verifyEmail(email: string, token: string) {
    return this.http.get<{ message: string }>(`${API_URL}/auth/verify-email`, { params: { email, token } });
  }

  resendVerification(email: string) {
    return this.http.post<{ message: string }>(`${API_URL}/auth/resend-verification`, { email });
  }

  /** keep header name / avatar in sync after the profile is edited */
  updateUser(patch: Partial<SessionUser>) {
    const current = this._user();
    if (!current) return;
    const next = { ...current, ...patch };
    this._user.set(next);
    if (this.browser) localStorage.setItem(USER_KEY, JSON.stringify(next));
  }

  logout() {
    if (this.browser) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private readUser(): SessionUser | null {
    if (!this.browser) return null;
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}