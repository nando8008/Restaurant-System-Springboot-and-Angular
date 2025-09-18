import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderRequestDto {
  orderByType: 'waiter' | 'customer';
  tableId: number;
  items: ItemDto[];
}

export interface ItemDto {
  foodId: number;
  quantity: number;
  courseType: string;
  specialInstructions: string;
}

@Injectable({
  providedIn: 'root'
})
export class InHouseService {
  private readonly baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  placeInHouseOrder(orderById: string, order: OrderRequestDto): Observable<any> {
    return this.http.post(`${this.baseUrl}/orders/inHouseOrderPlace/${orderById}`, order);
  }

  generateBill(billRequest: {
    tableId: number,
    placedById: string,
    paymentMode: string
  }) {
    return this.http.post(`${this.baseUrl}/billing/generate`, billRequest);
  }

  getBillPdf(tableId: number, discountCode: string, applyServiceCharge: boolean): Observable<Blob> {
    return this.http.get(`http://localhost:8080/billing/pdf/${tableId}`, {
      params: {
        discountCode,
        serviceCharge: applyServiceCharge.toString()
      },
      responseType: 'blob'
    });
  }
  payBill(tableId: number) {
    return this.http.put(`http://localhost:8080/billing/pay/${tableId}`, {}, { responseType: 'text' });
  }
}