import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Table } from '../tables/tables.component'; 

@Injectable({
  providedIn: 'root'
})
export class TablesService {
  private baseUrl = 'http://localhost:8080/tables';

  constructor(private http: HttpClient) {}

  getAllTables(): Observable<Table[]> {
    return this.http.get<Table[]>(`${this.baseUrl}/all`);
  }

  updateTableStatus(id: number, status: string): Observable<Table> {
    return this.http.put<Table>(`${this.baseUrl}/update-status/${id}?status=${status}`, {});
  }
}
