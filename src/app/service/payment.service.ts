import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private baseUrl = 'http://localhost:8080/orders';

  constructor(private http: HttpClient) {}

  placeOrder(sessionId: string): Observable<any> {
    const url = `${this.baseUrl}/place/${sessionId}`;
    return this.http.post(url, null); 
  }
}