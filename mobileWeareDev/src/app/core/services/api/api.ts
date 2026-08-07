import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../interfaces/api-response.model';


@Injectable({
  providedIn: 'root',
})
export class ApiService {

  private base = environment.apiUrl;

  constructor(private http: HttpClient) { }


  private buildParams(query?: Record<string, string | number | null | undefined>): HttpParams {
    let params = new HttpParams();
    if (query) {
      Object.keys(query).forEach((key) => {
        const value = query[key];
        if (value !== null && value !== undefined && value !== '') {
          params = params.set(key, String(value));
        }
      });
    }
    return params;
  }

  get<T>(path: string, query?: Record<string, string | number | null | undefined>) {
    const params = this.buildParams(query);
    return this.http.get<ApiResponse<T>>(`${this.base}${path}`, { params }).pipe(
      map((res) => res),
      catchError(this.handleError)
    );
  }

  post<T>(path: string, body: unknown) {
    return this.http.post<ApiResponse<T>>(`${this.base}${path}`, body).pipe(catchError(this.handleError));
  }

  postRaw<T>(path: string, body: unknown) {
    return this.http.post<T>(`${this.base}${path}`, body).pipe(catchError(this.handleError));
  }

  put<T>(path: string, body: unknown) {
    return this.http.put<ApiResponse<T>>(`${this.base}${path}`, body).pipe(catchError(this.handleError));
  }

  patch<T>(path: string, body: unknown) {
    return this.http.patch<ApiResponse<T>>(`${this.base}${path}`, body).pipe(catchError(this.handleError));
  }

  delete<T>(path: string) {
    return this.http.delete<ApiResponse<T>>(`${this.base}${path}`).pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    const msg = error?.error?.data?.error?.detail
      ?? error?.error?.data?.error
      ?? 'Error de conexión con el servidor';
    return throwError(() => ({ status: error.status, message: msg }));
  }
}