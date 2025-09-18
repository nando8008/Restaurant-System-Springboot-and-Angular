import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('jwt');

    if (!token || !role) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    const allowedRoles = route.data['roles'] as string[];
    if (allowedRoles.includes(role)) {
      return true;
    }

    alert('Access denied. You are not authorized to view this page.');
    this.router.navigate(['/home']);
    return false;
  }
}
