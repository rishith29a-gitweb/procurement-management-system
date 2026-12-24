import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { ProductsComponent } from './pages/products.component';
import { PurchaseOrdersComponent } from './pages/purchase-orders.component';
import { QuotationsComponent } from './pages/quotations.component';
import { RequisitionsComponent } from './pages/requisitions.component';
import { SuppliersComponent } from './pages/suppliers.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'suppliers', component: SuppliersComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'requisitions', component: RequisitionsComponent },
  { path: 'quotations', component: QuotationsComponent },
  { path: 'purchase-orders', component: PurchaseOrdersComponent },
  { path: '**', redirectTo: '' },
];
