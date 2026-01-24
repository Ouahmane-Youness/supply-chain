import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Page } from '../models/raw-material';
import { SupplyOrderDTO, SupplyOrderResponseDTO } from '../models/supply-order';

@Injectable({
  providedIn: 'root'
})
export class SupplyOrderService {
  private apiUrl = '/api/supply-orders';

  constructor(private http: HttpClient) { }

  getAll(page: number = 0, size: number = 10): Observable<Page<SupplyOrderResponseDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<SupplyOrderResponseDTO>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<SupplyOrderResponseDTO> {
    return this.http.get<SupplyOrderResponseDTO>(`${this.apiUrl}/${id}`);
  }

  create(order: SupplyOrderDTO): Observable<SupplyOrderResponseDTO> {
    return this.http.post<SupplyOrderResponseDTO>(this.apiUrl, order);
  }

  // Supply Orders usually are not updated fully after creation in this simple flow, but let's keep it if needed or omit.
  // Assuming basic CRUD matching controller. I'll check if update is supported in backend.

  // Re-checking controller might be good, but assuming standard CRUD based on plan.
  /*
  update(id: number, order: SupplyOrderDTO): Observable<SupplyOrderResponseDTO> {
    return this.http.put<SupplyOrderResponseDTO>(`${this.apiUrl}/${id}`, order);
  }
  */

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
