package com.procurement.service;

import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Supplier;
import com.procurement.exception.DuplicateResourceException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseOrderRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final ReferenceResolver referenceResolver;

    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository,
            ReferenceResolver referenceResolver) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.referenceResolver = referenceResolver;
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrder> findAll() {
        return purchaseOrderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public PurchaseOrder findById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));
    }

    public PurchaseOrder create(PurchaseOrder purchaseOrder) {
        String poNum = purchaseOrder.getPoNumber().trim();
        if (purchaseOrderRepository.existsByPoNumber(poNum)) {
            throw new DuplicateResourceException("PO number already exists: " + poNum);
        }
        Supplier supplier = referenceResolver.resolveSupplier(
                purchaseOrder.getSupplier(), purchaseOrder.getSupplierId());
        PurchaseRequisition requisition = referenceResolver.resolveRequisition(
                purchaseOrder.getRequisition(), purchaseOrder.getRequisitionId());

        purchaseOrder.setPurchaseOrderId(null);
        purchaseOrder.setPoNumber(poNum);
        purchaseOrder.setSupplier(supplier);
        purchaseOrder.setRequisition(requisition);
        if (purchaseOrder.getStatus() == null || purchaseOrder.getStatus().isBlank()) {
            purchaseOrder.setStatus("ISSUED");
        }
        return purchaseOrderRepository.save(purchaseOrder);
    }

    public PurchaseOrder update(Long id, PurchaseOrder updated) {
        PurchaseOrder existing = findById(id);
        String poNum = updated.getPoNumber().trim();
        if (purchaseOrderRepository.existsByPoNumberAndPurchaseOrderIdNot(poNum, id)) {
            throw new DuplicateResourceException("PO number already exists: " + poNum);
        }
        Supplier supplier = referenceResolver.resolveSupplier(updated.getSupplier(), updated.getSupplierId());
        PurchaseRequisition requisition = referenceResolver.resolveRequisition(
                updated.getRequisition(), updated.getRequisitionId());

        existing.setPoNumber(poNum);
        existing.setSupplier(supplier);
        existing.setRequisition(requisition);
        existing.setOrderDate(updated.getOrderDate());
        existing.setExpectedDeliveryDate(updated.getExpectedDeliveryDate());
        existing.setTotalAmount(updated.getTotalAmount());
        existing.setStatus((updated.getStatus() == null || updated.getStatus().isBlank())
                ? existing.getStatus()
                : updated.getStatus());
        return purchaseOrderRepository.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        purchaseOrderRepository.deleteById(id);
    }
}
