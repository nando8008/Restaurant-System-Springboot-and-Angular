import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ServeItem {
  foodName: string;
  quantity: number;
  specialInstructions: string;
}

export interface ServeGroup {
  groupId: number;
  serveOrder: number;
  courseType: string;
  tableNumber: number;
  items: ServeItem[];
}

export interface DeliveryGroup {
  groupId: number;
  serveOrder: number;
  courseType: string;
  customerId: string;
  items: ServeItem[];
  deliveryLocation?: DeliveryLocation; 
}
export interface DeliveryLocation {
  name: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zip: string;
  deliveryInstructions?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ServingService {
  private baseUrl = 'http://localhost:8080/serve';

  constructor(private http: HttpClient) {}

  getPendingServeGroups(): Observable<ServeGroup[]> {
    return this.http.get<ServeGroup[]>(`${this.baseUrl}/pending`);
  }

  markDelivered(groupId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/deliver/${groupId}`, {});
  }

  getPendingDeliveries(): Observable<DeliveryGroup[]> {
    return this.http.get<DeliveryGroup[]>(`${this.baseUrl}/deliveries`);
  }
}