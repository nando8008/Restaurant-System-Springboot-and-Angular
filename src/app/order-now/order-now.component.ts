import { Component ,OnDestroy,OnInit } from '@angular/core';
import { MenuComponent } from '../menu/menu.component';
import { CartComponent } from '../cart/cart.component';

@Component({
  selector: 'app-order-now',
  imports: [MenuComponent,CartComponent],
  templateUrl: './order-now.component.html',
  styleUrl: './order-now.component.css'
})
export class OrderNowComponent implements OnInit, OnDestroy{
  ngOnInit(): void {
    const reloaded = sessionStorage.getItem('orderNowReloaded');
    if (!reloaded) {
      sessionStorage.setItem('orderNowReloaded', 'true');
      window.location.reload();
    }
  }

  ngOnDestroy(): void {
    sessionStorage.removeItem('orderNowReloaded');
  }
}
