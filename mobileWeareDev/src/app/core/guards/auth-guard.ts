import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) { }

  async canActivate(): Promise<boolean> {
    const token = await this.auth.ensureValidToken();
    if (token) return true;
    this.router.navigate(['/auth/login']);
    return false;
  }
}