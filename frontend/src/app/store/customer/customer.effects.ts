import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { CustomerService } from '../../services/customer.service';
import * as CustomerActions from './customer.actions';
import { catchError, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectCustomerSearchParams } from './customer.selectors';
import { Router } from '@angular/router';

export const loadCustomers = createEffect(
  (actions$ = inject(Actions), store = inject(Store), customerService = inject(CustomerService)) => {
    return actions$.pipe(
      ofType(CustomerActions.loadCustomers, CustomerActions.setListSearchParams),
      withLatestFrom(store.select(selectCustomerSearchParams)),
      mergeMap(([action, query]) =>
        customerService.getCustomers(query.page, query.size, query.sort, query.search).pipe(
          map((response) => CustomerActions.loadCustomersSuccess({ response })),
          catchError((error) => of(CustomerActions.loadCustomersFailure({ error })))
        )
      )
    );
  },
  { functional: true }
);

export const loadCustomerById = createEffect(
  (actions$ = inject(Actions), customerService = inject(CustomerService)) => {
    return actions$.pipe(
      ofType(CustomerActions.loadCustomerById),
      mergeMap((action) =>
        customerService.getCustomerById(action.id).pipe(
          map((customer) => CustomerActions.loadCustomerByIdSuccess({ customer })),
          catchError((error) => of(CustomerActions.loadCustomerByIdFailure({ error })))
        )
      )
    );
  },
  { functional: true }
);

export const createCustomer = createEffect(
  (actions$ = inject(Actions), customerService = inject(CustomerService), router = inject(Router)) => {
    return actions$.pipe(
      ofType(CustomerActions.createCustomer),
      mergeMap((action) =>
        customerService.createCustomer(action.customer).pipe(
          map((customer) => {
            router.navigate(['/delivery/customers']);
            return CustomerActions.createCustomerSuccess({ customer });
          }),
          catchError((error) => of(CustomerActions.createCustomerFailure({ error })))
        )
      )
    );
  },
  { functional: true }
);

export const reloadAfterCreate = createEffect(
  (actions$ = inject(Actions)) => {
    return actions$.pipe(
      ofType(CustomerActions.createCustomerSuccess),
      map(() => CustomerActions.loadCustomers())
    );
  },
  { functional: true }
);

export const updateCustomer = createEffect(
  (actions$ = inject(Actions), customerService = inject(CustomerService), router = inject(Router)) => {
    return actions$.pipe(
      ofType(CustomerActions.updateCustomer),
      mergeMap((action) =>
        customerService.updateCustomer(action.id, action.customer).pipe(
          map((customer) => {
            router.navigate(['/delivery/customers', customer.id]);
            return CustomerActions.updateCustomerSuccess({ customer });
          }),
          catchError((error) => of(CustomerActions.updateCustomerFailure({ error })))
        )
      )
    );
  },
  { functional: true }
);

export const deleteCustomer = createEffect(
  (actions$ = inject(Actions), customerService = inject(CustomerService), router = inject(Router)) => {
    return actions$.pipe(
      ofType(CustomerActions.deleteCustomer),
      mergeMap((action) =>
        customerService.deleteCustomer(action.id).pipe(
          map(() => {
            router.navigate(['/delivery/customers']);
            return CustomerActions.deleteCustomerSuccess({ id: action.id });
          }),
          catchError((error) => of(CustomerActions.deleteCustomerFailure({ error })))
        )
      )
    );
  },
  { functional: true }
);

export const refreshAfterDelete = createEffect(
  (actions$ = inject(Actions)) => {
    return actions$.pipe(
      ofType(CustomerActions.deleteCustomerSuccess),
      map(() => CustomerActions.loadCustomers())
    );
  },
  { functional: true }
);
