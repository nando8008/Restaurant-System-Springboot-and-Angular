import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface Cart {
  id: number;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: number;
  foodId: number;
  foodName: string;
  quantity: number;
  specialInstructions?: string;
  unitPrice: number;
  addedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartServiceService {
  private apiUrl = 'http://localhost:8080/cart';
  private sessionId: string | null = null;

  private cart: Cart | null = null;
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private http: HttpClient,private router:Router) {
    if (this.ensureSessionId()) {
      this.loadCart();
    }
  }

  private ensureSessionId(): boolean {
    if (this.sessionId) return true;

    try {
      const token = localStorage.getItem('jwt');
      if (!token) return false;

      const payload = JSON.parse(atob(token.split('.')[1]));
      this.sessionId = payload.userId;
      return true;
    } catch (e) {
      console.error('JWT missing or invalid:', e);
      return false;
    }
  }

  getCustomerById(id: string): Observable<any> {
    return this.http.get<any>(`http://localhost:8080/customers/${id}`);
  }

  private loadCart() {
    if (!this.ensureSessionId()) return;

    this.http.get<{ cart: Cart; items: any[] }>(`${this.apiUrl}/${this.sessionId}`).subscribe(
      res => {
        this.cart = res.cart;
        this.cartItemsSubject.next(res.items);
      },
      error => {
        console.error('Error loading cart:', error);
      }
    );
  }

  addToCart(item: Partial<CartItem>) {
    if (!this.ensureSessionId()) {
      console.warn('Not logged in: skipping add to cart');
      return;
    }

    const payload = {
      foodId: item.foodId,
      foodName: item.foodName,
      quantity: item.quantity !== undefined ? item.quantity : 1,
      unitPrice: item.unitPrice,
      specialInstructions: item.specialInstructions || ''
    };

    this.http.post<any>(`${this.apiUrl}/${this.sessionId}/item`, payload).subscribe(
      added => {
        const enriched: CartItem = {
          id: added.id,
          foodId: added.food.id,
          foodName: added.food.name,
          quantity: added.quantity,
          specialInstructions: added.specialInstructions,
          unitPrice: added.unitPrice,
          addedAt: added.addedAt
        };
        const existing = this.cartItemsSubject.value.find(i => i.foodId === enriched.foodId);
        if (existing) {
          existing.quantity = enriched.quantity;
          this.cartItemsSubject.next([...this.cartItemsSubject.value]);
        } else {
          this.cartItemsSubject.next([...this.cartItemsSubject.value, enriched]);
        }
      },
      error => {
        console.error('Failed to add item:', error);
      }
    );
  }

  increaseQty(item: CartItem) {
    if (!this.cart || !this.ensureSessionId()) return;

    const newQty = item.quantity + 1;

    this.http.put<CartItem>(
      `${this.apiUrl}/${this.cart.id}/items/${item.foodId}`,
      newQty,
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).subscribe(
      updated => {
        const updatedItems = this.cartItemsSubject.value.map(ci =>
          ci.foodId === item.foodId ? { ...ci, quantity: updated.quantity } : ci
        );
        this.cartItemsSubject.next(updatedItems);
      },
      error => {
        console.error('Failed to increase quantity:', error);
      }
    );
  }

  decreaseQty(item: CartItem) {
    if (!this.cart || !this.ensureSessionId()) return;

    const newQty = item.quantity - 1;

    if (newQty < 1) {
      this.http.delete(`${this.apiUrl}/${this.cart.id}/items/${item.foodId}`).subscribe(() => {
        const filtered = this.cartItemsSubject.value.filter(ci => ci.foodId !== item.foodId);
        this.cartItemsSubject.next(filtered);
      }, error => {
        console.error('Failed to remove item:', error);
      });
      return;
    }

    this.http.put<CartItem>(
      `${this.apiUrl}/${this.cart.id}/items/${item.foodId}`,
      newQty,
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).subscribe(
      updated => {
        const updatedItems = this.cartItemsSubject.value.map(ci =>
          ci.foodId === item.foodId ? { ...ci, quantity: updated.quantity } : ci
        );
        this.cartItemsSubject.next(updatedItems);
      },
      error => {
        console.error('Failed to update quantity:', error);
      }
    );
  }

  updateSpecialInstructions(item: CartItem, instructions: string) {
    item.specialInstructions = instructions;
    this.cartItemsSubject.next([...this.cartItemsSubject.value]);
  }

  clearCart() {
    if (!this.cart || !this.ensureSessionId()) return;

    this.http.delete(`${this.apiUrl}/${this.cart.id}`).subscribe(() => {
      this.cartItemsSubject.next([]);
      this.cart = null;
    });
  }

  getCartId(): number | null {
    return this.cart?.id ?? null;
  }

  submitCartUpdates(): void {
    if (!this.cart || !this.ensureSessionId()) return;

    const payload = this.cartItemsSubject.value.map(item => ({
      food: { id: item.foodId },
      quantity: item.quantity,
      specialInstructions: item.specialInstructions
    }));

    this.http.put(`${this.apiUrl}/${this.cart.id}/items`, payload, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).subscribe({
      next: () => {
        this.router.navigate(['/cart']);
      },
      error: err => {
        console.error('Failed to update all cart items:', err);
      }
    });
  }
  public refreshCartFromServer(): void {
    if (!this.ensureSessionId()) return;

    this.http.get<{ cart: Cart; items: any[] }>(`${this.apiUrl}/${this.sessionId}`).subscribe(
      res => {
        this.cart = res.cart;
        this.cartItemsSubject.next(res.items);
      },
      error => {
        console.error('Error refreshing cart:', error);
      }
    );
  }
}
