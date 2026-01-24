import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Page } from '../models/raw-material';
import { SupplierDTO, SupplierResponseDTO } from '../models/supplier';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private apiUrl = '/api/suppliers';

  constructor(private http: HttpClient) { }

  getAll(page: number = 0, size: number = 10): Observable<Page<SupplierResponseDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<SupplierResponseDTO>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<SupplierResponseDTO> {
    return this.http.get<SupplierResponseDTO>(`${this.apiUrl}/${id}`);
  }

  create(supplier: SupplierDTO): Observable<SupplierResponseDTO> {
    return this.http.post<SupplierResponseDTO>(this.apiUrl, supplier);
  }

  update(id: number, supplier: SupplierDTO): Observable<SupplierResponseDTO> {
    return this.http.put<SupplierResponseDTO>(`${this.apiUrl}/${id}`, supplier);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
