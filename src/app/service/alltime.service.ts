import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

export interface Food {
  id: number;
  name: string;
  price: number;
  veg: string;
}

export interface OrderItem {
  id: number;
  quantity: number;
  specialInstructions: string;
  isPrepared: boolean;
  food: Food;
}

export interface OrderItemGroup {
  id: number;
  courseType: string;
  serveOrder: number;
  isReady: boolean;
  delivered: boolean;
  items: OrderItem[];
}

export interface Order {
  id: number;
  orderById: string;
  orderByType: string;
  tableId: number | null;
  orderTime: string;
  completionTime: string;
  status: string;
  groups: OrderItemGroup[];
}

@Injectable({
  providedIn: 'root',
})
export class AlltimeService {
  private apiUrl = 'http://localhost:8080/orders/history';

  constructor(private http: HttpClient) {}

  private getCustomerIdFromToken(): string | null {
    const token = localStorage.getItem('jwt');
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId || null;
    } catch (error) {
      console.error('Invalid JWT token:', error);
      return null;
    }
  }

  getOrdersForCurrentCustomer(): Observable<Order[]> {
    const customerId = this.getCustomerIdFromToken();
    if (!customerId) {
      return throwError(() => new Error('Invalid or missing token'));
    }
    return this.http.get<Order[]>(`${this.apiUrl}/${customerId}`);
  }

  getOrderBillPdf(orderId: number) {
    const url = `http://localhost:8080/billing/pdf/order/${orderId}`;
    return this.http.get(url, { responseType: 'blob' });
  }
}
