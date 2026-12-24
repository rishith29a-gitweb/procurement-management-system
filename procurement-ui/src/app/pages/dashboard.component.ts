import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">Procurement Dashboard</h2>
        <p class="text-muted mb-0">Live overview of requisitions, quotations, and purchase orders</p>
      </div>
      <button class="btn btn-outline-primary btn-sm" (click)="load()" [disabled]="loading()">
        {{ loading() ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    @if (summary(); as s) {
      <div class="row g-3 mb-4">
        <div class="col-md-6 col-xl-3">
          <div class="card border-primary h-100 shadow-sm">
            <div class="card-body">
              <div class="text-muted small text-uppercase fw-semibold">Open Requisitions</div>
              <div class="display-6 fw-bold text-primary my-2">{{ s.openRequisitions }}</div>
              <a routerLink="/requisitions" class="small text-decoration-none">Manage Requisitions &rarr;</a>
            </div>
          </div>
        </div>
        <div class="col-md-6 col-xl-3">
          <div class="card border-warning h-100 shadow-sm">
            <div class="card-body">
              <div class="text-muted small text-uppercase fw-semibold">Pending Quotations</div>
              <div class="display-6 fw-bold text-warning my-2">{{ s.pendingQuotations }}</div>
              <a routerLink="/quotations" class="small text-decoration-none">Compare Quotations &rarr;</a>
            </div>
          </div>
        </div>
        <div class="col-md-6 col-xl-3">
          <div class="card border-info h-100 shadow-sm">
            <div class="card-body">
              <div class="text-muted small text-uppercase fw-semibold">Open Purchase Orders</div>
              <div class="display-6 fw-bold text-info my-2">{{ s.openPurchaseOrders }}</div>
              <a routerLink="/purchase-orders" class="small text-decoration-none">View Purchase Orders &rarr;</a>
            </div>
          </div>
        </div>
        <div class="col-md-6 col-xl-3">
          <div class="card border-success h-100 shadow-sm">
            <div class="card-body">
              <div class="text-muted small text-uppercase fw-semibold">Outstanding Order Value</div>
              <div class="h2 fw-bold text-success my-2">
                {{ s.outstandingOrderValue | currency: 'INR' : 'symbol' : '1.2-2' }}
              </div>
              <span class="small text-muted">Active undelivered POs</span>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-md-6">
          <div class="card shadow-sm">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <div class="text-muted small">Registered Suppliers</div>
                <div class="h4 mb-0 fw-bold">{{ s.totalSuppliers }}</div>
              </div>
              <a routerLink="/suppliers" class="btn btn-outline-secondary btn-sm">View Suppliers</a>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card shadow-sm">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <div class="text-muted small">Catalog Products</div>
                <div class="h4 mb-0 fw-bold">{{ s.totalProducts }}</div>
              </div>
              <a routerLink="/products" class="btn btn-outline-secondary btn-sm">View Products</a>
            </div>
          </div>
        </div>
      </div>
    } @else if (!loading() && !error()) {
      <div class="text-muted">No summary data available.</div>
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getDashboard().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err));
        this.loading.set(false);
      },
    });
  }
}
