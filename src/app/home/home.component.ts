import { Component } from '@angular/core';

import { Router, RouterModule,NavigationEnd  } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  isLoggedIn = false;
  constructor(private router: Router) {}
  
  ngOnInit(): void {
    this.checkLoginStatus();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.checkLoginStatus();
      }
    });
  }

  checkLoginStatus() {
    this.isLoggedIn = localStorage.getItem('loggedIn') === 'true';
  }

  handleLoginLogout() {
    if (this.isLoggedIn) {
      localStorage.clear();
      this.isLoggedIn = false;
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/home']);
      });
    } else {
      this.router.navigate(['/login']);
    }
  }

  orderNowPage() {
    this.router.navigate(['/orderNow']);
  }

}
