import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PurchaseOrder, PurchaseRequisition, Supplier } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-purchase-orders',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <h2 class="mb-3">Purchase Orders</h2>

    @if (error()) {
      <div class="alert alert-danger alert-dismissible fade show">
        {{ error() }}
        <button type="button" class="btn-close" (click)="error.set(null)"></button>
      </div>
    }
    @if (success()) {
      <div class="alert alert-success alert-dismissible fade show">
        {{ success() }}
        <button type="button" class="btn-close" (click)="success.set(null)"></button>
      </div>
    }

    <div class="card shadow-sm mb-4">
      <div class="card-header bg-white fw-semibold">
        {{ editingId() ? 'Edit Purchase Order #' + editingId() : 'Create Purchase Order' }}
      </div>
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="save()" class="row g-3">
          <div class="col-md-3">
            <label class="form-label">PO Number *</label>
            <input class="form-control" formControlName="poNumber" placeholder="PO-2026-504" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Supplier *</label>
            <select class="form-select" formControlName="supplierId">
              <option [ngValue]="0" disabled>Select supplier...</option>
              @for (s of suppliers(); track s.supplierId) {
                <option [ngValue]="s.supplierId">{{ s.supplierCode }} - {{ s.companyName }}</option>
              }
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Requisition *</label>
            <select class="form-select" formControlName="requisitionId">
              <option [ngValue]="0" disabled>Select requisition...</option>
              @for (r of requisitions(); track r.requisitionId) {
                <option [ngValue]="r.requisitionId">{{ r.requestNumber }} - {{ r.productName }}</option>
              }
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Status *</label>
            <select class="form-select" formControlName="status">
              @for (st of statuses; track st) {
                <option [value]="st">{{ st }}</option>
              }
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Order Date *</label>
            <input type="date" class="form-control" formControlName="orderDate" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Expected Delivery Date *</label>
            <input type="date" class="form-control" formControlName="expectedDeliveryDate" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Total Amount *</label>
            <input type="number" step="0.01" class="form-control" formControlName="totalAmount" />
          </div>
          <div class="col-12 d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ editingId() ? 'Update Purchase Order' : 'Create Purchase Order' }}
            </button>
            @if (editingId()) {
              <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
            }
          </div>
        </form>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="card-body table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>PO #</th>
              <th>Supplier</th>
              <th>Requisition</th>
              <th>Order Date</th>
              <th>Expected Delivery</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (po of purchaseOrders(); track po.purchaseOrderId) {
              <tr>
                <td class="fw-semibold">{{ po.poNumber }}</td>
                <td>{{ po.supplier?.companyName }}</td>
                <td>{{ po.requisition?.requestNumber }}</td>
                <td>{{ po.orderDate }}</td>
                <td>{{ po.expectedDeliveryDate }}</td>
                <td>{{ po.totalAmount | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                <td><span class="badge bg-primary">{{ po.status }}</span></td>
                <td class="text-end text-nowrap">
                  <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(po)">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" (click)="remove(po)">Delete</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8" class="text-center text-muted py-3">No purchase orders found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PurchaseOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly statuses = ['ISSUED', 'CONFIRMED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED', 'CLOSED', 'CANCELLED'];
  readonly purchaseOrders = signal<PurchaseOrder[]>([]);
  readonly suppliers = signal<Supplier[]>([]);
  readonly requisitions = signal<PurchaseRequisition[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  private readonly today = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.nonNullable.group({
    poNumber: ['', [Validators.required, Validators.minLength(2)]],
    supplierId: [0, [Validators.required, Validators.min(1)]],
    requisitionId: [0, [Validators.required, Validators.min(1)]],
    orderDate: [this.today, [Validators.required]],
    expectedDeliveryDate: [this.today, [Validators.required]],
    totalAmount: [0, [Validators.required, Validators.min(0.01)]],
    status: ['ISSUED', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.api.getPurchaseOrders().subscribe({
      next: (data) => this.purchaseOrders.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
    this.api.getSuppliers().subscribe({
      next: (data) => this.suppliers.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
    this.api.getRequisitions().subscribe({
      next: (data) => this.requisitions.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  edit(po: PurchaseOrder): void {
    this.editingId.set(po.purchaseOrderId ?? null);
    this.form.patchValue({
      poNumber: po.poNumber,
      supplierId: po.supplier?.supplierId ?? 0,
      requisitionId: po.requisition?.requisitionId ?? 0,
      orderDate: po.orderDate,
      expectedDeliveryDate: po.expectedDeliveryDate,
      totalAmount: po.totalAmount,
      status: po.status,
    });
    this.error.set(null);
    this.success.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      poNumber: '',
      supplierId: 0,
      requisitionId: 0,
      orderDate: this.today,
      expectedDeliveryDate: this.today,
      totalAmount: 0,
      status: 'ISSUED',
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    const payload: PurchaseOrder = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id
      ? this.api.updatePurchaseOrder(id, payload)
      : this.api.createPurchaseOrder(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(id ? 'Purchase order updated.' : 'Purchase order created.');
        this.resetForm();
        this.loadAll();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  remove(po: PurchaseOrder): void {
    if (!po.purchaseOrderId || !confirm(`Delete purchase order "${po.poNumber}"?`)) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.api.deletePurchaseOrder(po.purchaseOrderId).subscribe({
      next: () => {
        if (this.editingId() === po.purchaseOrderId) this.resetForm();
        this.success.set('Purchase order deleted.');
        this.loadAll();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
