import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PurchaseRequisition, Quotation, Supplier } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-quotations',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe],
  template: `
    <h2 class="mb-3">Quotations</h2>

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
        {{ editingId() ? 'Edit Quotation #' + editingId() : 'Capture Supplier Quotation' }}
      </div>
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="save()" class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Quotation # *</label>
            <input class="form-control" formControlName="quotationNumber" placeholder="QTN-2026-104" />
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
          <div class="col-md-3">
            <label class="form-label">Quotation Date *</label>
            <input type="date" class="form-control" formControlName="quotationDate" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Validity Date *</label>
            <input type="date" class="form-control" formControlName="validityDate" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Quoted Amount *</label>
            <input type="number" step="0.01" class="form-control" formControlName="quotedAmount" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Delivery Days *</label>
            <input type="number" class="form-control" formControlName="deliveryDays" />
          </div>
          <div class="col-12 d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ editingId() ? 'Update Quotation' : 'Save Quotation' }}
            </button>
            @if (editingId()) {
              <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
            }
          </div>
        </form>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="card-body">
        <div class="row align-items-center mb-3 g-2">
          <div class="col-md-5">
            <label class="form-label small text-muted mb-1">Filter / Compare by Requisition</label>
            <select
              class="form-select"
              [ngModel]="filterRequisitionId()"
              (ngModelChange)="filterRequisitionId.set($event)"
            >
              <option value="">All Requisitions</option>
              @for (r of requisitions(); track r.requisitionId) {
                <option [value]="r.requisitionId">{{ r.requestNumber }} - {{ r.productName }}</option>
              }
            </select>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Quotation #</th>
                <th>Requisition</th>
                <th>Supplier</th>
                <th>Quoted Amount</th>
                <th>Delivery Days</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (q of filteredQuotations(); track q.quotationId) {
                <tr [class.table-success]="lowestAmount() !== null && q.quotedAmount === lowestAmount()">
                  <td class="fw-semibold">{{ q.quotationNumber }}</td>
                  <td>{{ q.requisition?.requestNumber }}</td>
                  <td>{{ q.supplier?.companyName }}</td>
                  <td class="fw-semibold">
                    {{ q.quotedAmount | currency: 'INR' : 'symbol' : '1.2-2' }}
                    @if (lowestAmount() !== null && q.quotedAmount === lowestAmount()) {
                      <span class="badge bg-success ms-1">Lowest</span>
                    }
                  </td>
                  <td>{{ q.deliveryDays }} days</td>
                  <td>{{ q.validityDate }}</td>
                  <td><span class="badge bg-secondary">{{ q.status }}</span></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(q)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(q)">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="text-center text-muted py-3">No quotations found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class QuotationsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly statuses = ['SUBMITTED', 'PENDING', 'UNDER_REVIEW', 'OPEN', 'ACCEPTED', 'REJECTED'];
  readonly quotations = signal<Quotation[]>([]);
  readonly suppliers = signal<Supplier[]>([]);
  readonly requisitions = signal<PurchaseRequisition[]>([]);
  readonly filterRequisitionId = signal('');
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  private readonly today = new Date().toISOString().slice(0, 10);

  readonly filteredQuotations = computed(() => {
    const reqId = Number(this.filterRequisitionId());
    const list = reqId
      ? this.quotations().filter((q) => q.requisition?.requisitionId === reqId)
      : this.quotations();
    return [...list].sort((a, b) => a.quotedAmount - b.quotedAmount);
  });

  readonly lowestAmount = computed(() => {
    const reqId = Number(this.filterRequisitionId());
    const list = this.filteredQuotations();
    if (!reqId || list.length < 2) return null;
    return Math.min(...list.map((q) => q.quotedAmount));
  });

  readonly form = this.fb.nonNullable.group({
    quotationNumber: ['', [Validators.required, Validators.minLength(2)]],
    supplierId: [0, [Validators.required, Validators.min(1)]],
    requisitionId: [0, [Validators.required, Validators.min(1)]],
    quotationDate: [this.today, [Validators.required]],
    validityDate: [this.today, [Validators.required]],
    quotedAmount: [0, [Validators.required, Validators.min(0.01)]],
    deliveryDays: [7, [Validators.required, Validators.min(1)]],
    status: ['SUBMITTED', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.api.getQuotations().subscribe({
      next: (data) => this.quotations.set(data),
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

  edit(q: Quotation): void {
    this.editingId.set(q.quotationId ?? null);
    this.form.patchValue({
      quotationNumber: q.quotationNumber,
      supplierId: q.supplier?.supplierId ?? 0,
      requisitionId: q.requisition?.requisitionId ?? 0,
      quotationDate: q.quotationDate,
      validityDate: q.validityDate,
      quotedAmount: q.quotedAmount,
      deliveryDays: q.deliveryDays,
      status: q.status,
    });
    this.error.set(null);
    this.success.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      quotationNumber: '',
      supplierId: 0,
      requisitionId: 0,
      quotationDate: this.today,
      validityDate: this.today,
      quotedAmount: 0,
      deliveryDays: 7,
      status: 'SUBMITTED',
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
    const payload: Quotation = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id ? this.api.updateQuotation(id, payload) : this.api.createQuotation(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(id ? 'Quotation updated.' : 'Quotation created.');
        this.resetForm();
        this.loadAll();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  remove(q: Quotation): void {
    if (!q.quotationId || !confirm(`Delete quotation "${q.quotationNumber}"?`)) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.api.deleteQuotation(q.quotationId).subscribe({
      next: () => {
        if (this.editingId() === q.quotationId) this.resetForm();
        this.success.set('Quotation deleted.');
        this.loadAll();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
