import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Supplier } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  template: `
    <h2 class="mb-3">Suppliers</h2>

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
        {{ editingId() ? 'Edit Supplier #' + editingId() : 'Add New Supplier' }}
      </div>
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="save()" class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Supplier Code *</label>
            <input class="form-control" formControlName="supplierCode" placeholder="SUP-1004" />
            @if (hasError('supplierCode')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-5">
            <label class="form-label">Company Name *</label>
            <input class="form-control" formControlName="companyName" />
            @if (hasError('companyName')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-4">
            <label class="form-label">Contact Person *</label>
            <input class="form-control" formControlName="contactPerson" />
            @if (hasError('contactPerson')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-4">
            <label class="form-label">Email *</label>
            <input type="email" class="form-control" formControlName="email" />
            @if (hasError('email')) {
              <div class="text-danger small">Valid email is required</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">Phone *</label>
            <input class="form-control" formControlName="phone" />
            @if (hasError('phone')) {
              <div class="text-danger small">Required (min 7 chars)</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">City *</label>
            <input class="form-control" formControlName="city" />
            @if (hasError('city')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-2">
            <label class="form-label">Status</label>
            <select class="form-select" formControlName="status">
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
          <div class="col-12">
            <label class="form-label">Address *</label>
            <input class="form-control" formControlName="address" />
            @if (hasError('address')) {
              <div class="text-danger small">Required (min 3 chars)</div>
            }
          </div>
          <div class="col-12 d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ editingId() ? 'Update Supplier' : 'Create Supplier' }}
            </button>
            @if (editingId()) {
              <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
            }
          </div>
        </form>
      </div>
    </div>

    @if (selected(); as sup) {
      <div class="card border-info shadow-sm mb-4">
        <div class="card-header bg-info-subtle d-flex justify-content-between align-items-center">
          <span class="fw-semibold">Supplier Details: {{ sup.companyName }}</span>
          <button class="btn btn-sm btn-outline-dark" (click)="selected.set(null)">Close</button>
        </div>
        <div class="card-body row g-2">
          <div class="col-md-4"><strong>Code:</strong> {{ sup.supplierCode }}</div>
          <div class="col-md-4"><strong>Contact:</strong> {{ sup.contactPerson }}</div>
          <div class="col-md-4"><strong>Status:</strong> {{ sup.status }}</div>
          <div class="col-md-4"><strong>Email:</strong> {{ sup.email }}</div>
          <div class="col-md-4"><strong>Phone:</strong> {{ sup.phone }}</div>
          <div class="col-md-4"><strong>City:</strong> {{ sup.city }}</div>
          <div class="col-12"><strong>Address:</strong> {{ sup.address }}</div>
        </div>
      </div>
    }

    <div class="card shadow-sm">
      <div class="card-body">
        <div class="row mb-3">
          <div class="col-md-5">
            <input
              class="form-control"
              placeholder="Search suppliers by code, company, contact, or city..."
              [ngModel]="search()"
              (ngModelChange)="search.set($event)"
            />
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Code</th>
                <th>Company</th>
                <th>Contact</th>
                <th>Email</th>
                <th>City</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of filteredSuppliers(); track s.supplierId) {
                <tr>
                  <td class="fw-semibold">{{ s.supplierCode }}</td>
                  <td>{{ s.companyName }}</td>
                  <td>{{ s.contactPerson }}</td>
                  <td>{{ s.email }}</td>
                  <td>{{ s.city }}</td>
                  <td>
                    <span class="badge" [class]="s.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'">
                      {{ s.status }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-info me-1" (click)="selected.set(s)">View</button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(s)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(s)">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="text-center text-muted py-3">No suppliers found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class SuppliersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly suppliers = signal<Supplier[]>([]);
  readonly search = signal('');
  readonly selected = signal<Supplier | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  readonly filteredSuppliers = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.suppliers();
    return this.suppliers().filter((s) =>
      [s.supplierCode, s.companyName, s.contactPerson, s.city, s.email, s.status]
        .some((v) => v.toLowerCase().includes(q))
    );
  });

  readonly form = this.fb.nonNullable.group({
    supplierCode: ['', [Validators.required, Validators.minLength(2)]],
    companyName: ['', [Validators.required, Validators.minLength(2)]],
    contactPerson: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    address: ['', [Validators.required, Validators.minLength(3)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    status: ['ACTIVE', [Validators.required]],
  });

  ngOnInit(): void {
    this.load();
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  load(): void {
    this.api.getSuppliers().subscribe({
      next: (data) => this.suppliers.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  edit(s: Supplier): void {
    this.editingId.set(s.supplierId ?? null);
    this.form.patchValue(s);
    this.error.set(null);
    this.success.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      supplierCode: '',
      companyName: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      status: 'ACTIVE',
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
    const payload: Supplier = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id ? this.api.updateSupplier(id, payload) : this.api.createSupplier(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(id ? 'Supplier updated.' : 'Supplier created.');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  remove(s: Supplier): void {
    if (!s.supplierId || !confirm(`Delete supplier "${s.companyName}" (${s.supplierCode})?`)) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.api.deleteSupplier(s.supplierId).subscribe({
      next: () => {
        if (this.selected()?.supplierId === s.supplierId) this.selected.set(null);
        if (this.editingId() === s.supplierId) this.resetForm();
        this.success.set('Supplier deleted.');
        this.load();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
