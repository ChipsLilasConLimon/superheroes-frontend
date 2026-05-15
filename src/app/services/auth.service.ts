import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<{ nombre: string } | null>(null);
  private apiUrl = 'api/auth/login';

  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  // Helper para saber si estamos en el navegador
  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  constructor() {
    // Solo accedemos a localStorage si estamos en el navegador
    if (this.isBrowser) {
      const savedUser = localStorage.getItem('user_name');
      const token = localStorage.getItem('token');
      if (savedUser && token) {
        this.currentUser.set({ nombre: savedUser });
      }
    }
  }

  setLoginData(nombre: string, token: string) {
    if (this.isBrowser) {
      localStorage.setItem('token', token);
      localStorage.setItem('user_name', nombre);
    }
    this.currentUser.set({ nombre });
  }

  login(credentials: any): Observable<any> {
    return this.http.post(this.apiUrl, credentials).pipe(
      tap((res: any) => {
        if (res.token && this.isBrowser) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('user', JSON.stringify(res.user));
        }
      })
    );
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.clear();
    }
    this.currentUser.set(null);
  }

  isLoggedIn(): boolean {
    return !!this.currentUser();
  }
}