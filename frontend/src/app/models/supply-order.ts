import { SupplierResponseDTO } from './supplier';
import { RawMaterialResponseDTO } from './raw-material';

export interface SupplyOrderLineDTO {
  idLine?: number;
  rawMaterialId: number;
  quantity: number;
  unitPrice: number;
}

export interface SupplyOrderDTO {
  idOrder?: number;
  orderNumber: string;
  supplierId: number;
  orderDate: string;
  status?: string;
  orderLines: SupplyOrderLineDTO[];
}

export interface SupplyOrderLineResponseDTO {
  idLine: number;
  rawMaterial: RawMaterialResponseDTO;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SupplyOrderResponseDTO {
  idOrder: number;
  orderNumber: string;
  supplier: SupplierResponseDTO;
  orderDate: string;
  status: string;
  totalAmount: number;
  orderLines: SupplyOrderLineResponseDTO[];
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
