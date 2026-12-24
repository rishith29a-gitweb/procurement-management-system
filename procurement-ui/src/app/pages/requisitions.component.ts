import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PurchaseRequisition } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-requisitions',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <h2 class="mb-3">Purchase Requisitions</h2>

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
        {{ editingId() ? 'Edit Requisition #' + editingId() : 'Create Purchase Requisition' }}
      </div>
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="save()" class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Request Number *</label>
            <input class="form-control" formControlName="requestNumber" placeholder="PR-2026-004" />
            @if (hasError('requestNumber')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">Request Date *</label>
            <input type="date" class="form-control" formControlName="requestDate" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Required Date *</label>
            <input type="date" class="form-control" formControlName="requiredDate" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Status *</label>
            <select class="form-select" formControlName="status">
              @for (st of statuses; track st) {
                <option [value]="st">{{ st }}</option>
              }
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Department *</label>
            <input class="form-control" formControlName="department" />
            @if (hasError('department')) {
              <div class="text-danger small">Department is required</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">Requested By *</label>
            <input class="form-control" formControlName="requestedBy" />
            @if (hasError('requestedBy')) {
              <div class="text-danger small">Requester is required</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">Product Name *</label>
            <input class="form-control" formControlName="productName" />
            @if (hasError('productName')) {
              <div class="text-danger small">Product name is required</div>
            }
          </div>
          <div class="col-md-1">
            <label class="form-label">Qty *</label>
            <input type="number" class="form-control" formControlName="quantity" />
          </div>
          <div class="col-md-2">
            <label class="form-label">Est. Price *</label>
            <input type="number" step="0.01" class="form-control" formControlName="estimatedPrice" />
          </div>
          <div class="col-12">
            <label class="form-label">Remarks</label>
            <input class="form-control" formControlName="remarks" />
          </div>
          <div class="col-12 d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ editingId() ? 'Update Requisition' : 'Create Requisition' }}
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
              <th>Request #</th>
              <th>Department</th>
              <th>Requested By</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Est. Price</th>
              <th>Required Date</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (r of requisitions(); track r.requisitionId) {
              <tr>
                <td class="fw-semibold">{{ r.requestNumber }}</td>
                <td>{{ r.department }}</td>
                <td>{{ r.requestedBy }}</td>
                <td>{{ r.productName }}</td>
                <td>{{ r.quantity }}</td>
                <td>{{ r.estimatedPrice | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                <td>{{ r.requiredDate }}</td>
                <td>
                  <select
                    class="form-select form-select-sm w-auto"
                    [value]="r.status"
                    (change)="quickStatus(r, $any($event.target).value)"
                  >
                    @for (st of statuses; track st) {
                      <option [value]="st">{{ st }}</option>
                    }
                  </select>
                </td>
                <td class="text-end text-nowrap">
                  <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(r)">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" (click)="remove(r)">Delete</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="9" class="text-center text-muted py-3">No requisitions found.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class RequisitionsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly statuses = ['PENDING', 'OPEN', 'APPROVED', 'QUOTED', 'FULFILLED', 'COMPLETED', 'CLOSED', 'REJECTED', 'CANCELLED'];
  readonly requisitions = signal<PurchaseRequisition[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  private readonly today = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.nonNullable.group({
    requestNumber: ['', [Validators.required, Validators.minLength(2)]],
    requestDate: [this.today, [Validators.required]],
    department: ['', [Validators.required]],
    requestedBy: ['', [Validators.required]],
    requiredDate: [this.today, [Validators.required]],
    productName: ['', [Validators.required]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    estimatedPrice: [0, [Validators.required, Validators.min(0.01)]],
    status: ['PENDING', [Validators.required]],
    remarks: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  load(): void {
    this.api.getRequisitions().subscribe({
      next: (data) => this.requisitions.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  edit(r: PurchaseRequisition): void {
    this.editingId.set(r.requisitionId ?? null);
    this.form.patchValue({ ...r, remarks: r.remarks ?? '' });
    this.error.set(null);
    this.success.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      requestNumber: '',
      requestDate: this.today,
      department: '',
      requestedBy: '',
      requiredDate: this.today,
      productName: '',
      quantity: 1,
      estimatedPrice: 0,
      status: 'PENDING',
      remarks: '',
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
    const payload: PurchaseRequisition = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id ? this.api.updateRequisition(id, payload) : this.api.createRequisition(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(id ? 'Requisition updated.' : 'Requisition created.');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  quickStatus(r: PurchaseRequisition, status: string): void {
    if (!r.requisitionId) return;
    this.error.set(null);
    this.api.updateRequisition(r.requisitionId, { ...r, status }).subscribe({
      next: () => {
        this.success.set(`Updated ${r.requestNumber} status to ${status}.`);
        this.load();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  remove(r: PurchaseRequisition): void {
    if (!r.requisitionId || !confirm(`Delete requisition "${r.requestNumber}"?`)) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.api.deleteRequisition(r.requisitionId).subscribe({
      next: () => {
        if (this.editingId() === r.requisitionId) this.resetForm();
        this.success.set('Requisition deleted.');
        this.load();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
