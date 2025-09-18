import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartServiceService, CartItem } from '../service/cart-service.service';
import { Router } from '@angular/router';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule,NgbModalModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];

  couponCode: string = '';
  couponApplied: boolean = false;
  couponMessage: string = '';
  showCouponInput: boolean = false;

  constructor(private cartService: CartServiceService,private router: Router) {}

  @Output() getTotalFromChild= new EventEmitter<number>();

  isCartRoute(): boolean {
    return this.router.url === '/cart' || this.router.url === '/location';
  }

  isLocationRoute(): boolean {
    return this.router.url === '/location';
  }

  ngOnInit(): void {

    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
      console.log(items);
      this.emitTotal();
    });
  }

  updateSpecialInstructions(item: CartItem, value: string): void {
    this.cartService.updateSpecialInstructions(item, value);
  }

  getTotal(): number {
    return this.cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
  }

  getTax(): number {
    const total = this.getTotal();
    return +(total * 0.12).toFixed(2);
  }

  getDiscount(): number {
    if (this.couponApplied) {
      return +(this.getTotal() * 0.1).toFixed(2);
    }
    return 0;
  }

  getGrandTotal(): number {
    const subtotal = this.getTotal();
    const tax = this.getTax();
    const discount = this.getDiscount();
    return +(subtotal + tax - discount).toFixed(2);
  }

  applyCoupon(): void {
    if (this.couponCode.trim().toUpperCase() === 'KNOWOWNER') {
      this.couponApplied = true;
      this.couponMessage = '🎉 Coupon applied: 10% discount!';
    } else {
      this.couponApplied = false;
      this.couponMessage = '❌ Invalid coupon code.';
    }
    this.emitTotal();
  }

  trackByFoodId(index: number, item: CartItem): number {
    return item.foodId;
  }

  increaseQty(item: CartItem): void {
    this.cartService.increaseQty(item);
    this.emitTotal();
  }

  decreaseQty(item: CartItem): void {
    this.cartService.decreaseQty(item);
    this.emitTotal();
  }

  clearCart(): void {
    this.cartService.clearCart();
    window.location.reload();

  }

  proceedToNext(): void {
    if (!this.isCartRoute()){
      this.cartService.submitCartUpdates();
      this.router.navigate(['/cart']);
    }else{
      this.router.navigate(['/location']);
    }
  }

  private emitTotal(): void {
    const total = this.getGrandTotal();
    this.getTotalFromChild.emit(total);
  }
}
