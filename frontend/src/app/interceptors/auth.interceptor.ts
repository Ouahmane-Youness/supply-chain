import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const userStr = localStorage.getItem('currentUser');
  if (userStr) {
    const user = JSON.parse(userStr);
    if (user.authData) {
      const cloned = req.clone({
        setHeaders: {
          Authorization: `Basic ${user.authData}`
        }
      });
      return next(cloned);
    }
  }
  return next(req);
};
