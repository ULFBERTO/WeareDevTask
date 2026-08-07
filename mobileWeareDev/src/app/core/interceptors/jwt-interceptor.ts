import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { catchError, concatMap } from 'rxjs/operators';
import { AuthService } from '../services/auth/auth';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return from(this.auth.ensureValidToken()).pipe(
      concatMap((token) => {
        const authorized = token
          ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
          : req;
        return next.handle(authorized);
      }),
      catchError((error) => {
        if (error?.status === 401) {
          const alreadyRetried = req.headers.has('X-Retry');
          if (!alreadyRetried) {
            return from(this.auth.refresh()).pipe(
              concatMap((ok) => {
                if (!ok) {
                  this.auth.logout();
                  return throwError(() => error);
                }
                return from(this.auth.ensureValidToken()).pipe(
                  concatMap((fresh) =>
                    next.handle(
                      req.clone({
                        setHeaders: { Authorization: `Bearer ${fresh}` },
                        headers: req.headers.set('X-Retry', '1'),
                      }),
                    ),
                  ),
                );
              }),
              catchError((err) => {
                this.auth.logout();
                return throwError(() => err);
              }),
            );
          } else {
            this.auth.logout();
          }
        }
        return throwError(() => error);
      }),
    );
  }
}