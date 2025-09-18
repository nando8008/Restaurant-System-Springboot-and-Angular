import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { CartServiceService } from '../service/cart-service.service';
import { CheckoutService } from '../service/checkout.service';

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [CommonModule, FormsModule, CartComponent],
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.css']
})
export class LocationComponent implements OnInit{
  location = {
    name: '',
    phone: '',
    street: '',
    apartment: '',
    city: '',
    state: '',
    zip: '',
    deliveryInstructions: ''
  };

  totalPrice: number = 0;

  constructor(private router: Router,private cartService: CartServiceService,private checkoutService:CheckoutService) {}

  ngOnInit(): void {
    const token = localStorage.getItem('jwt');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload.userId;

      this.cartService.getCustomerById(userId).subscribe({
        next: (data) => {
          this.location.name = data.name;
          this.location.phone = data.phone;
        },
        error: (err) => {
          console.error('❌ Failed to fetch customer info', err);
        }
      });
    }
  }

  blurCloseBtn(event: Event) {
    (event.target as HTMLElement).blur();
  }

  submitLocation(form: NgForm) {
    if (form.valid) {
      this.checkoutService.setLocation(this.location);
      this.router.navigate(['/payment']);
    }
  }

  updateTotal(total: number) {
    setTimeout(() => {
      this.totalPrice = total;
    });
  }
  
}
