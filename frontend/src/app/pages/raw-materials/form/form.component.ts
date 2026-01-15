import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RawMaterialService } from '../../../services/raw-material.service';
import { RawMaterialDTO } from '../../../models/raw-material';

@Component({
  selector: 'app-form',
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
    private rawMaterialService: RawMaterialService
  ) {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      description: [''],
      stock: [0, [Validators.required, Validators.min(0)]],
      reservedStock: [0, [Validators.required, Validators.min(0)]],
      stockMin: [0, [Validators.required, Validators.min(0)]],
      unit: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.isAddMode = !this.id;

    if (!this.isAddMode) {
      this.rawMaterialService.getById(this.id)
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
    const material: RawMaterialDTO = this.form.value;

    if (this.isAddMode) {
      this.createUser(material);
    } else {
      this.updateUser(material);
    }
  }

  private createUser(material: RawMaterialDTO): void {
    this.rawMaterialService.create(material)
      .subscribe({
        next: () => {
          this.router.navigate(['/raw-materials']);
        },
        error: error => {
          console.error(error);
          this.loading = false;
        }
      });
  }

  private updateUser(material: RawMaterialDTO): void {
    this.rawMaterialService.update(this.id, material)
      .subscribe({
        next: () => {
          this.router.navigate(['/raw-materials']);
        },
        error: error => {
          console.error(error);
          this.loading = false;
        }
      });
  }
}
