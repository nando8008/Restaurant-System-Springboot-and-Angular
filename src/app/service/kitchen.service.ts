import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { KitchenItem } from '../kitchen/kitchen.component';

@Injectable({
  providedIn: 'root'
})
export class KitchenService {
  private baseUrl='http://localhost:8080/kitchen';

  constructor(private http:HttpClient) { }

  getAll():Observable<KitchenItem[]>{
    return this.http.get<KitchenItem[]>(`${this.baseUrl}/all`);
  }

  updateStatus(id:number,status : string):Observable<KitchenItem>{
    const token = localStorage.getItem('jwt');
    const payload = JSON.parse(atob(token!.split('.')[1]));
    const userId = payload.userId;
    return this.http.put<KitchenItem>(`${this.baseUrl}/update-status/${id}?status=${status}&userId=${userId}`,{});
  }
}
