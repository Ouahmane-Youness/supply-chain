import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SupplyOrderService } from '../../../services/supply-order.service';
import { SupplyOrderResponseDTO, Page } from '../../../models/supply-order';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-supply-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent implements OnInit {
  orders: SupplyOrderResponseDTO[] = [];
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  loading = false;

  constructor(private supplyOrderService: SupplyOrderService) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.supplyOrderService.getAll(this.currentPage, this.pageSize)
      .subscribe(data => this.handleResponse(data));
  }

  handleResponse(data: Page<SupplyOrderResponseDTO>): void {
    this.orders = data.content;
    this.totalPages = data.totalPages;
    this.totalElements = data.totalElements;
    this.loading = false;
  }

  deleteOrder(id: number): void {
    if (confirm('Are you sure you want to delete this order?')) {
      this.supplyOrderService.delete(id).subscribe(() => {
        this.loadOrders();
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadOrders();
  }
}
