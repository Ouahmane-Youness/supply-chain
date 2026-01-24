export interface SupplierDTO {
  idSupplier?: number;
  name: string;
  contact: string;
  email: string;
  phone?: string;
  rating?: number;
  leadTime?: number;
}

export interface SupplierResponseDTO {
  idSupplier: number;
  name: string;
  contact: string;
  email: string;
  phone: string;
  rating: number;
  leadTime: number;
}

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  last: boolean;
  first: boolean;
  size: number;
  number: number;
  empty: boolean;
}
