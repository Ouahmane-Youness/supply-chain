import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SupplyOrderService } from '../../../services/supply-order.service';
import { SupplierService } from '../../../services/supplier.service';
import { RawMaterialService } from '../../../services/raw-material.service';
import { SupplyOrderDTO } from '../../../models/supply-order';
import { SupplierResponseDTO } from '../../../models/supplier';
import { RawMaterialResponseDTO } from '../../../models/raw-material';

@Component({
  selector: 'app-supply-order-form',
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
  suppliers: SupplierResponseDTO[] = [];
  materials: RawMaterialResponseDTO[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private supplyOrderService: SupplyOrderService,
    private supplierService: SupplierService,
    private rawMaterialService: RawMaterialService
  ) {
    this.form = this.formBuilder.group({
      orderNumber: ['', Validators.required],
      supplierId: [null, Validators.required],
      orderDate: [new Date().toISOString().split('T')[0], Validators.required],
      status: ['PENDING'],
      orderLines: this.formBuilder.array([])
    });
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.isAddMode = !this.id;

    // Load dependencies first
    this.loadSuppliers();
    this.loadMaterials();

    if (!this.isAddMode) {
      this.supplyOrderService.getById(this.id)
        .subscribe(order => {
          // Patch simple fields
          this.form.patchValue({
             orderNumber: order.orderNumber,
             supplierId: order.supplier.idSupplier,
             orderDate: order.orderDate,
             status: order.status
          });
          
          // Clear and repopulate order lines
          this.orderLines.clear();
          order.orderLines.forEach(line => {
             this.orderLines.push(this.formBuilder.group({
                rawMaterialId: [line.rawMaterial.idMaterial, Validators.required],
                quantity: [line.quantity, [Validators.required, Validators.min(1)]],
                unitPrice: [line.unitPrice, [Validators.required, Validators.min(0)]]
             }));
          });
          
          this.form.disable(); // View mode only for now as update is complex/not required
        });
    } else {
        // Add one empty line for new orders
        this.addLine();
    }
  }

  loadSuppliers() {
      this.supplierService.getAll(0, 100).subscribe(data => this.suppliers = data.content);
  }

  loadMaterials() {
      this.rawMaterialService.getAll(0, 100).subscribe(data => this.materials = data.content);
  }

  get orderLines() {
    return this.form.get('orderLines') as FormArray;
  }

  get f() { return this.form.controls; }

  addLine() {
    this.orderLines.push(this.formBuilder.group({
      rawMaterialId: [null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]]
    }));
  }

  removeLine(index: number) {
    this.orderLines.removeAt(index);
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const order: SupplyOrderDTO = this.form.value;

    if (this.isAddMode) {
      this.createOrder(order);
    } else {
      // update logic if needed
      this.loading = false;
    }
  }

  private createOrder(order: SupplyOrderDTO): void {
    this.supplyOrderService.create(order)
      .subscribe({
        next: () => {
          this.router.navigate(['/supply-orders']);
        },
        error: error => {
          console.error(error);
          this.loading = false;
        }
      });
  }
}
