import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  DashboardSummary,
  Product,
  PurchaseOrder,
  PurchaseRequisition,
  Quotation,
  Supplier,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`);
  }

  getSuppliers(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(`${this.baseUrl}/suppliers`);
  }
  createSupplier(data: Supplier): Observable<Supplier> {
    return this.http.post<Supplier>(`${this.baseUrl}/suppliers`, data);
  }
  updateSupplier(id: number, data: Supplier): Observable<Supplier> {
    return this.http.put<Supplier>(`${this.baseUrl}/suppliers/${id}`, data);
  }
  deleteSupplier(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/suppliers/${id}`);
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`);
  }
  createProduct(data: Product): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, data);
  }
  updateProduct(id: number, data: Product): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, data);
  }
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/products/${id}`);
  }

  getRequisitions(): Observable<PurchaseRequisition[]> {
    return this.http.get<PurchaseRequisition[]>(`${this.baseUrl}/requisitions`);
  }
  createRequisition(data: PurchaseRequisition): Observable<PurchaseRequisition> {
    return this.http.post<PurchaseRequisition>(`${this.baseUrl}/requisitions`, data);
  }
  updateRequisition(id: number, data: PurchaseRequisition): Observable<PurchaseRequisition> {
    return this.http.put<PurchaseRequisition>(`${this.baseUrl}/requisitions/${id}`, data);
  }
  deleteRequisition(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/requisitions/${id}`);
  }

  getQuotations(): Observable<Quotation[]> {
    return this.http.get<Quotation[]>(`${this.baseUrl}/quotations`);
  }
  createQuotation(data: Quotation): Observable<Quotation> {
    return this.http.post<Quotation>(`${this.baseUrl}/quotations`, data);
  }
  updateQuotation(id: number, data: Quotation): Observable<Quotation> {
    return this.http.put<Quotation>(`${this.baseUrl}/quotations/${id}`, data);
  }
  deleteQuotation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/quotations/${id}`);
  }

  getPurchaseOrders(): Observable<PurchaseOrder[]> {
    return this.http.get<PurchaseOrder[]>(`${this.baseUrl}/purchase-orders`);
  }
  createPurchaseOrder(data: PurchaseOrder): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(`${this.baseUrl}/purchase-orders`, data);
  }
  updatePurchaseOrder(id: number, data: PurchaseOrder): Observable<PurchaseOrder> {
    return this.http.put<PurchaseOrder>(`${this.baseUrl}/purchase-orders/${id}`, data);
  }
  deletePurchaseOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/purchase-orders/${id}`);
  }
}

export function extractApiError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Record<string, unknown> | string | null;
    if (body && typeof body === 'object') {
      const msg = body['error'] ?? body['message'];
      if (typeof msg === 'string' && msg.trim()) {
        return msg;
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
    return err.status === 0
      ? 'Cannot reach backend API at http://localhost:8080/api'
      : `Request failed (HTTP ${err.status})`;
  }
  return 'An unexpected error occurred';
}
