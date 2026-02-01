export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  postalCode?: string;
  ordersCount?: number;
  hasActiveOrders?: boolean;
}

export interface CustomerState {
  query: {
    page: number;
    size: number;
    sort: string;
    search: string;
  };
  customers: Customer[];
  selectedCustomer: Customer | null;
  totalElements: number;
  totalPages: number;
  loadingList: boolean;
  loadingDetail: boolean;
  loadingCreate: boolean;
  loadingUpdate: boolean;
  loadingDelete: boolean;
  error: {
    operation: string;
    status: number;
    message: string;
    detail?: string;
  } | null;
  lastOperation: {
    type: 'create' | 'update' | 'delete' | null;
    status: 'success' | 'failure' | null;
    customerId?: number;
  };
}
