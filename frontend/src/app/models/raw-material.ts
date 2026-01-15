export interface SupplierResponseDTO {
  id: number;
  name: string;
  contactInfo: string;
  address: string;
}

export interface RawMaterialDTO {
  idMaterial?: number;
  name: string;
  description?: string;
  stock: number;
  reservedStock: number;
  stockMin: number;
  unit: string;
  supplierIds?: number[];
}

export interface RawMaterialResponseDTO {
  idMaterial: number;
  name: string;
  description?: string;
  stock: number;
  reservedStock: number;
  stockMin: number;
  unit: string;
  lastRestockDate?: string;
  lowStock: boolean;
  suppliers: SupplierResponseDTO[];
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
