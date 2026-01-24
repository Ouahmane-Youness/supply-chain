import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SupplierService } from '../../../services/supplier.service';
import { SupplierDTO } from '../../../models/supplier';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent implements OnInit {
  form: FormGroup;
  isAddMode = true;
  id = 0;
  loading = false;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private supplierService: SupplierService
  ) {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      contact: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      rating: [0, [Validators.min(0)]],
      leadTime: [0, [Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.isAddMode = !this.id;

    if (!this.isAddMode) {
      this.supplierService.getById(this.id)
        .subscribe(x => {
          this.form.patchValue(x);
        });
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const supplier: SupplierDTO = this.form.value;

    if (this.isAddMode) {
      this.createSupplier(supplier);
    } else {
      this.updateSupplier(supplier);
    }
  }

  private createSupplier(supplier: SupplierDTO): void {
    this.supplierService.create(supplier)
      .subscribe({
        next: () => {
          this.router.navigate(['/suppliers']);
        },
        error: error => {
          console.error(error);
          this.loading = false;
        }
      });
  }

  private updateSupplier(supplier: SupplierDTO): void {
    this.supplierService.update(this.id, supplier)
      .subscribe({
        next: () => {
          this.router.navigate(['/suppliers']);
        },
        error: error => {
          console.error(error);
          this.loading = false;
        }
      });
  }
}
