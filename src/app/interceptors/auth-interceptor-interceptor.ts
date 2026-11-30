import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';
// import { API_URL } from '../api.config';
import { AuthService } from '../services/auth';
import { API_URL } from '../features/api.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toastr = inject(ToastrService);

  // attach the JWT token to every API call
  const token = auth.token;
  const request = token && req.url.startsWith(API_URL)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(
    catchError(err => {
      // token expired / invalid on a protected call -> back to login
      if (err.status === 401 && !req.url.includes('/auth/')) {
        auth.logout();
        toastr.warning('Session expired. Please login again.');
      }
      return throwError(() => err);
    })
  );
};