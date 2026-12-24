import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../models';
import { ApiService, extractApiError } from '../services/api.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe],
  template: `
    <h2 class="mb-3">Products</h2>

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
        {{ editingId() ? 'Edit Product #' + editingId() : 'Add New Product' }}
      </div>
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="save()" class="row g-3">
          <div class="col-md-3">
            <label class="form-label">SKU *</label>
            <input class="form-control" formControlName="sku" placeholder="SKU-004" />
            @if (hasError('sku')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-4">
            <label class="form-label">Product Name *</label>
            <input class="form-control" formControlName="productName" />
            @if (hasError('productName')) {
              <div class="text-danger small">Required (min 2 chars)</div>
            }
          </div>
          <div class="col-md-2">
            <label class="form-label">Unit *</label>
            <input class="form-control" formControlName="unit" placeholder="UNIT / BOX" />
            @if (hasError('unit')) {
              <div class="text-danger small">Required</div>
            }
          </div>
          <div class="col-md-3">
            <label class="form-label">Standard Price *</label>
            <input type="number" step="0.01" class="form-control" formControlName="standardPrice" />
            @if (hasError('standardPrice')) {
              <div class="text-danger small">Must be greater than 0</div>
            }
          </div>
          <div class="col-md-9">
            <label class="form-label">Description *</label>
            <input class="form-control" formControlName="description" />
            @if (hasError('description')) {
              <div class="text-danger small">Description is required</div>
            }
          </div>
          <div class="col-md-3 d-flex align-items-end">
            <div class="form-check mb-2">
              <input id="prodActive" type="checkbox" class="form-check-input" formControlName="active" />
              <label for="prodActive" class="form-check-label">Active</label>
            </div>
          </div>
          <div class="col-12 d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ editingId() ? 'Update Product' : 'Create Product' }}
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
        <div class="row mb-3">
          <div class="col-md-5">
            <input
              class="form-control"
              placeholder="Search products by SKU, name, description, or unit..."
              [ngModel]="search()"
              (ngModelChange)="search.set($event)"
            />
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Description</th>
                <th>Unit</th>
                <th>Standard Price</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of filteredProducts(); track p.productId) {
                <tr>
                  <td class="fw-semibold">{{ p.sku }}</td>
                  <td>{{ p.productName }}</td>
                  <td class="text-muted small">{{ p.description }}</td>
                  <td>{{ p.unit }}</td>
                  <td>{{ p.standardPrice | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                  <td>
                    <span class="badge" [class]="p.active ? 'bg-success' : 'bg-secondary'">
                      {{ p.active ? 'ACTIVE' : 'INACTIVE' }}
                    </span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(p)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(p)">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="text-center text-muted py-3">No products found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class ProductsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  readonly products = signal<Product[]>([]);
  readonly search = signal('');
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  readonly filteredProducts = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.products();
    return this.products().filter((p) =>
      [p.sku, p.productName, p.description, p.unit].some((v) => v.toLowerCase().includes(q))
    );
  });

  readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.minLength(2)]],
    productName: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required]],
    unit: ['', [Validators.required]],
    standardPrice: [0, [Validators.required, Validators.min(0.01)]],
    active: [true],
  });

  ngOnInit(): void {
    this.load();
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  load(): void {
    this.api.getProducts().subscribe({
      next: (data) => this.products.set(data),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  edit(p: Product): void {
    this.editingId.set(p.productId ?? null);
    this.form.patchValue(p);
    this.error.set(null);
    this.success.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({
      sku: '',
      productName: '',
      description: '',
      unit: '',
      standardPrice: 0,
      active: true,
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
    const payload: Product = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id ? this.api.updateProduct(id, payload) : this.api.createProduct(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(id ? 'Product updated.' : 'Product created.');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  remove(p: Product): void {
    if (!p.productId || !confirm(`Delete product "${p.productName}" (${p.sku})?`)) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.api.deleteProduct(p.productId).subscribe({
      next: () => {
        if (this.editingId() === p.productId) this.resetForm();
        this.success.set('Product deleted.');
        this.load();
      },
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
