import { createReducer, on } from '@ngrx/store';
import { CustomerState } from '../../models/customer.model';
import * as CustomerActions from './customer.actions';

export const initialState: CustomerState = {
  query: {
    page: 0,
    size: 10,
    sort: 'name,asc',
    search: '',
  },
  customers: [],
  selectedCustomer: null,
  totalElements: 0,
  totalPages: 0,
  loadingList: false,
  loadingDetail: false,
  loadingCreate: false,
  loadingUpdate: false,
  loadingDelete: false,
  error: null,
  lastOperation: {
    type: null,
    status: null,
  },
};

export const customerReducer = createReducer(
  initialState,

  // List
  on(CustomerActions.setListSearchParams, (state, params) => ({
    ...state,
    query: { ...state.query, ...params },
  })),
  on(CustomerActions.resetListFilters, (state) => ({
    ...state,
    query: initialState.query,
  })),
  on(CustomerActions.loadCustomers, (state) => ({
    ...state,
    loadingList: true,
    error: null,
  })),
  on(CustomerActions.loadCustomersSuccess, (state, { response }) => ({
    ...state,
    loadingList: false,
    customers: response.content,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
  })),
  on(CustomerActions.loadCustomersFailure, (state, { error }) => ({
    ...state,
    loadingList: false,
    error: { operation: 'loadList', status: error.status, message: error.message },
  })),

  // Detail
  on(CustomerActions.loadCustomerById, (state) => ({
    ...state,
    loadingDetail: true,
    error: null,
  })),
  on(CustomerActions.loadCustomerByIdSuccess, (state, { customer }) => ({
    ...state,
    loadingDetail: false,
    selectedCustomer: customer,
  })),
  on(CustomerActions.loadCustomerByIdFailure, (state, { error }) => ({
    ...state,
    loadingDetail: false,
    error: { operation: 'loadDetail', status: error.status, message: error.message },
  })),
  on(CustomerActions.selectCustomer, (state, { customer }) => ({
    ...state,
    selectedCustomer: customer,
  })),
  on(CustomerActions.clearSelectedCustomer, (state) => ({
    ...state,
    selectedCustomer: null,
  })),

  // Create
  on(CustomerActions.createCustomer, (state) => ({
    ...state,
    loadingCreate: true,
    error: null,
    lastOperation: { type: 'create' as const, status: null },
  })),
  on(CustomerActions.createCustomerSuccess, (state, { customer }) => ({
    ...state,
    loadingCreate: false,
    customers: [...state.customers, customer],
    lastOperation: { type: 'create' as const, status: 'success' as const, customerId: customer.id },
  })),
  on(CustomerActions.createCustomerFailure, (state, { error }) => ({
    ...state,
    loadingCreate: false,
    error: { operation: 'create', status: error.status, message: error.message },
    lastOperation: { type: 'create' as const, status: 'failure' as const },
  })),

  // Update
  on(CustomerActions.updateCustomer, (state) => ({
    ...state,
    loadingUpdate: true,
    error: null,
    lastOperation: { type: 'update' as const, status: null },
  })),
  on(CustomerActions.updateCustomerSuccess, (state, { customer }) => ({
    ...state,
    loadingUpdate: false,
    customers: state.customers.map((c) => (c.id === customer.id ? customer : c)),
    selectedCustomer: customer,
    lastOperation: { type: 'update' as const, status: 'success' as const, customerId: customer.id },
  })),
  on(CustomerActions.updateCustomerFailure, (state, { error }) => ({
    ...state,
    loadingUpdate: false,
    error: { operation: 'update', status: error.status, message: error.message },
    lastOperation: { type: 'update' as const, status: 'failure' as const },
  })),

  // Delete
  on(CustomerActions.deleteCustomer, (state) => ({
    ...state,
    loadingDelete: true,
    error: null,
    lastOperation: { type: 'delete' as const, status: null },
  })),
  on(CustomerActions.deleteCustomerSuccess, (state, { id }) => ({
    ...state,
    loadingDelete: false,
    customers: state.customers.filter((c) => c.id !== id),
    lastOperation: { type: 'delete' as const, status: 'success' as const },
  })),
  on(CustomerActions.deleteCustomerFailure, (state, { error }) => ({
    ...state,
    loadingDelete: false,
    error: { operation: 'delete', status: error.status, message: error.message },
    lastOperation: { type: 'delete' as const, status: 'failure' as const },
  })),

  // Utils
  on(CustomerActions.resetLastOperation, (state) => ({
    ...state,
    lastOperation: { type: null, status: null },
  })),
  on(CustomerActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
