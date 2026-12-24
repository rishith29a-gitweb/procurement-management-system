package com.procurement.controller;

import com.procurement.entity.Product;
import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.Supplier;
import com.procurement.service.DashboardService;
import com.procurement.service.DashboardService.DashboardSummary;
import com.procurement.service.ProductService;
import com.procurement.service.PurchaseOrderService;
import com.procurement.service.PurchaseRequisitionService;
import com.procurement.service.QuotationService;
import com.procurement.service.SupplierService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Single REST API controller exposing dashboard summary and CRUD endpoints for all procurement entities.
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ProcurementApiController {

    private final DashboardService dashboardService;
    private final SupplierService supplierService;
    private final ProductService productService;
    private final PurchaseRequisitionService requisitionService;
    private final QuotationService quotationService;
    private final PurchaseOrderService purchaseOrderService;

    public ProcurementApiController(
            DashboardService dashboardService,
            SupplierService supplierService,
            ProductService productService,
            PurchaseRequisitionService requisitionService,
            QuotationService quotationService,
            PurchaseOrderService purchaseOrderService) {
        this.dashboardService = dashboardService;
        this.supplierService = supplierService;
        this.productService = productService;
        this.requisitionService = requisitionService;
        this.quotationService = quotationService;
        this.purchaseOrderService = purchaseOrderService;
    }

    @GetMapping("/dashboard")
    public DashboardSummary getDashboard() {
        return dashboardService.getSummary();
    }

    // --- Suppliers ---

    @GetMapping("/suppliers")
    public List<Supplier> getSuppliers() {
        return supplierService.findAll();
    }

    @GetMapping("/suppliers/{id}")
    public Supplier getSupplier(@PathVariable Long id) {
        return supplierService.findById(id);
    }

    @PostMapping("/suppliers")
    @ResponseStatus(HttpStatus.CREATED)
    public Supplier createSupplier(@Valid @RequestBody Supplier supplier) {
        return supplierService.create(supplier);
    }

    @PutMapping("/suppliers/{id}")
    public Supplier updateSupplier(@PathVariable Long id, @Valid @RequestBody Supplier supplier) {
        return supplierService.update(id, supplier);
    }

    @DeleteMapping("/suppliers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSupplier(@PathVariable Long id) {
        supplierService.delete(id);
    }

    // --- Products ---

    @GetMapping("/products")
    public List<Product> getProducts() {
        return productService.findAll();
    }

    @GetMapping("/products/{id}")
    public Product getProduct(@PathVariable Long id) {
        return productService.findById(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(@Valid @RequestBody Product product) {
        return productService.create(product);
    }

    @PutMapping("/products/{id}")
    public Product updateProduct(@PathVariable Long id, @Valid @RequestBody Product product) {
        return productService.update(id, product);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long id) {
        productService.delete(id);
    }

    // --- Requisitions ---

    @GetMapping("/requisitions")
    public List<PurchaseRequisition> getRequisitions() {
        return requisitionService.findAll();
    }

    @GetMapping("/requisitions/{id}")
    public PurchaseRequisition getRequisition(@PathVariable Long id) {
        return requisitionService.findById(id);
    }

    @PostMapping("/requisitions")
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseRequisition createRequisition(@Valid @RequestBody PurchaseRequisition requisition) {
        return requisitionService.create(requisition);
    }

    @PutMapping("/requisitions/{id}")
    public PurchaseRequisition updateRequisition(
            @PathVariable Long id, @Valid @RequestBody PurchaseRequisition requisition) {
        return requisitionService.update(id, requisition);
    }

    @DeleteMapping("/requisitions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRequisition(@PathVariable Long id) {
        requisitionService.delete(id);
    }

    // --- Quotations ---

    @GetMapping("/quotations")
    public List<Quotation> getQuotations() {
        return quotationService.findAll();
    }

    @GetMapping("/quotations/{id}")
    public Quotation getQuotation(@PathVariable Long id) {
        return quotationService.findById(id);
    }

    @PostMapping("/quotations")
    @ResponseStatus(HttpStatus.CREATED)
    public Quotation createQuotation(@Valid @RequestBody Quotation quotation) {
        return quotationService.create(quotation);
    }

    @PutMapping("/quotations/{id}")
    public Quotation updateQuotation(@PathVariable Long id, @Valid @RequestBody Quotation quotation) {
        return quotationService.update(id, quotation);
    }

    @DeleteMapping("/quotations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuotation(@PathVariable Long id) {
        quotationService.delete(id);
    }

    // --- Purchase Orders ---

    @GetMapping("/purchase-orders")
    public List<PurchaseOrder> getPurchaseOrders() {
        return purchaseOrderService.findAll();
    }

    @GetMapping("/purchase-orders/{id}")
    public PurchaseOrder getPurchaseOrder(@PathVariable Long id) {
        return purchaseOrderService.findById(id);
    }

    @PostMapping("/purchase-orders")
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseOrder createPurchaseOrder(@Valid @RequestBody PurchaseOrder purchaseOrder) {
        return purchaseOrderService.create(purchaseOrder);
    }

    @PutMapping("/purchase-orders/{id}")
    public PurchaseOrder updatePurchaseOrder(
            @PathVariable Long id, @Valid @RequestBody PurchaseOrder purchaseOrder) {
        return purchaseOrderService.update(id, purchaseOrder);
    }

    @DeleteMapping("/purchase-orders/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePurchaseOrder(@PathVariable Long id) {
        purchaseOrderService.delete(id);
    }
}
