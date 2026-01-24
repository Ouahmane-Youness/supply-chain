import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SupplierService } from '../../../services/supplier.service';
import { SupplierResponseDTO, Page } from '../../../models/supplier';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent implements OnInit {
  suppliers: SupplierResponseDTO[] = [];
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  loading = false;

  constructor(private supplierService: SupplierService) { }

  ngOnInit(): void {
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.loading = true;
    this.supplierService.getAll(this.currentPage, this.pageSize)
      .subscribe(data => this.handleResponse(data));
  }

  handleResponse(data: Page<SupplierResponseDTO>): void {
    this.suppliers = data.content;
    this.totalPages = data.totalPages;
    this.totalElements = data.totalElements;
    this.loading = false;
  }

  deleteSupplier(id: number): void {
    if (confirm('Are you sure you want to delete this supplier?')) {
      this.supplierService.delete(id).subscribe(() => {
        this.loadSuppliers();
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadSuppliers();
  }
}
