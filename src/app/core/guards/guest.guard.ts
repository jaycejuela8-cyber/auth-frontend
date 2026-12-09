import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';


export const guestGuard: CanActivateFn = (route, state) => {
   const authService = inject(AuthService);
   const router = inject(Router);


   if (!authService.isLoggedIn()) {
       return true;
   }

   // Naka-login na: ipadpad sa saktong dashboard base sa role
   return router.createUrlTree([authService.isAdmin() ? '/admin' : '/dashboard']);
};