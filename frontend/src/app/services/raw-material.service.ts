import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Page, RawMaterialDTO, RawMaterialResponseDTO } from '../models/raw-material';

@Injectable({
  providedIn: 'root'
})
export class RawMaterialService {
  private apiUrl = '/api/raw-materials';

  constructor(private http: HttpClient) { }

  getAll(page: number = 0, size: number = 10): Observable<Page<RawMaterialResponseDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<RawMaterialResponseDTO>>(this.apiUrl, { params });
  }

  getLowStock(page: number = 0, size: number = 10): Observable<Page<RawMaterialResponseDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<RawMaterialResponseDTO>>(`${this.apiUrl}/low-stock`, { params });
  }

  search(term: string, page: number = 0, size: number = 10): Observable<Page<RawMaterialResponseDTO>> {
    let params = new HttpParams()
      .set('searchTerm', term)
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<RawMaterialResponseDTO>>(`${this.apiUrl}/search`, { params });
  }

  getById(id: number): Observable<RawMaterialResponseDTO> {
    return this.http.get<RawMaterialResponseDTO>(`${this.apiUrl}/${id}`);
  }

  create(material: RawMaterialDTO): Observable<RawMaterialResponseDTO> {
    return this.http.post<RawMaterialResponseDTO>(this.apiUrl, material);
  }

  update(id: number, material: RawMaterialDTO): Observable<RawMaterialResponseDTO> {
    return this.http.put<RawMaterialResponseDTO>(`${this.apiUrl}/${id}`, material);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
