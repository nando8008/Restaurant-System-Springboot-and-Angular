<<<<<<< HEAD
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartServiceService, CartItem } from '../services/cart-service.service';
=======
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartServiceService, CartItem } from '../service/cart-service.service';
import { Router } from '@angular/router';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
>>>>>>> master

@Component({
  selector: 'app-cart',
  standalone: true,
<<<<<<< HEAD
  imports: [CommonModule, FormsModule],
=======
  imports: [CommonModule, FormsModule,NgbModalModule],
>>>>>>> master
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];

<<<<<<< HEAD
  constructor(private cartService: CartServiceService) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
=======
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
>>>>>>> master
    });
  }

  updateSpecialInstructions(item: CartItem, value: string): void {
<<<<<<< HEAD
    item.special_instructions = value;
    // Optionally update backend here
    // this.cartService.updateItemInstructions(item);
=======
    this.cartService.updateSpecialInstructions(item, value);
>>>>>>> master
  }

  getTotal(): number {
    return this.cartItems.reduce(
<<<<<<< HEAD
      (sum, item) => sum + item.unit_price * item.quantity,
=======
      (sum, item) => sum + item.unitPrice * item.quantity,
>>>>>>> master
      0
    );
  }

<<<<<<< HEAD
  trackByFoodId(index: number, item: CartItem): number {
    return item.food_id;
=======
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
>>>>>>> master
  }
}
