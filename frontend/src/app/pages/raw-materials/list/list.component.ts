import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RawMaterialService } from '../../../services/raw-material.service';
import { RawMaterialResponseDTO, Page } from '../../../models/raw-material';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent implements OnInit {
  materials: RawMaterialResponseDTO[] = [];
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  searchTerm = '';
  showLowStock = false;
  loading = false;

  constructor(private rawMaterialService: RawMaterialService) { }

  ngOnInit(): void {
    this.loadMaterials();
  }

  loadMaterials(): void {
    this.loading = true;
    if (this.searchTerm) {
      this.rawMaterialService.search(this.searchTerm, this.currentPage, this.pageSize)
        .subscribe(data => this.handleResponse(data));
    } else if (this.showLowStock) {
      this.rawMaterialService.getLowStock(this.currentPage, this.pageSize)
        .subscribe(data => this.handleResponse(data));
    } else {
      this.rawMaterialService.getAll(this.currentPage, this.pageSize)
        .subscribe(data => this.handleResponse(data));
    }
  }

  handleResponse(data: Page<RawMaterialResponseDTO>): void {
    this.materials = data.content;
    this.totalPages = data.totalPages;
    this.totalElements = data.totalElements;
    this.loading = false;
  }

  onSearch(): void {
    this.currentPage = 0;
    this.loadMaterials();
  }

  toggleLowStock(): void {
    this.currentPage = 0;
    this.showLowStock = !this.showLowStock;
    // reset search if toggling low stock
    if (this.showLowStock) this.searchTerm = '';
    this.loadMaterials();
  }

  deleteMaterial(id: number): void {
    if (confirm('Are you sure you want to delete this material?')) {
      this.rawMaterialService.delete(id).subscribe(() => {
        this.loadMaterials();
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadMaterials();
  }
}
