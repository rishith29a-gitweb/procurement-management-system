package com.procurement.service;

import com.procurement.repository.ProductRepository;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import com.procurement.repository.SupplierRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final List<String> CLOSED_REQUISITION_STATUSES =
            List.of("CLOSED", "COMPLETED", "CANCELLED", "REJECTED", "FULFILLED");
    private static final List<String> PENDING_QUOTATION_STATUSES =
            List.of("PENDING", "SUBMITTED", "UNDER_REVIEW", "OPEN");
    private static final List<String> CLOSED_PO_STATUSES =
            List.of("DELIVERED", "COMPLETED", "CLOSED", "CANCELLED");

    private final PurchaseRequisitionRepository requisitionRepository;
    private final QuotationRepository quotationRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    public DashboardService(
            PurchaseRequisitionRepository requisitionRepository,
            QuotationRepository quotationRepository,
            PurchaseOrderRepository purchaseOrderRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository) {
        this.requisitionRepository = requisitionRepository;
        this.quotationRepository = quotationRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
    }

    public DashboardSummary getSummary() {
        long openRequisitions = requisitionRepository.countByStatusNotIn(CLOSED_REQUISITION_STATUSES);
        long pendingQuotations = quotationRepository.countByStatusIn(PENDING_QUOTATION_STATUSES);
        long openPurchaseOrders = purchaseOrderRepository.countByStatusNotIn(CLOSED_PO_STATUSES);
        long totalSuppliers = supplierRepository.count();
        long totalProducts = productRepository.count();
        BigDecimal outstandingOrderValue =
                purchaseOrderRepository.sumOutstandingAmountByStatusNotIn(CLOSED_PO_STATUSES);

        return new DashboardSummary(
                openRequisitions,
                pendingQuotations,
                openPurchaseOrders,
                totalSuppliers,
                totalProducts,
                outstandingOrderValue != null ? outstandingOrderValue : BigDecimal.ZERO
        );
    }

    public record DashboardSummary(
            long openRequisitions,
            long pendingQuotations,
            long openPurchaseOrders,
            long totalSuppliers,
            long totalProducts,
            BigDecimal outstandingOrderValue
    ) {
    }
}
