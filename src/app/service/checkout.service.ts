import { Injectable } from '@angular/core';
import { Observable} from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CheckoutService {
  private locationData: any = null;
  private baseUrl = 'http://localhost:8080/';

  constructor(private http: HttpClient) {}

  setLocation(location: any): void {
    this.locationData = location;
  }

  getLocation(): any {
    return this.locationData;
  }

  clearLocation(): void {
    this.locationData = null;
  }

  submitLocationForOrder(orderId: number): Observable<any> {
    if (!this.locationData) {
      throw new Error('Location data not set');
    }

    const payload = { ...this.locationData, orderId };

    return this.http.post<any>(
      `${this.baseUrl}orders/orderLocation`,
      payload
    );
  }
}
