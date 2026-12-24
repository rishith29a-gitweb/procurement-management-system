package com.procurement.service;

import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Supplier;
import com.procurement.exception.BadRequestException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.SupplierRepository;
import org.springframework.stereotype.Component;

/**
 * Shared helper for resolving supplier and requisition associations from either nested objects or raw IDs.
 */
@Component
public class ReferenceResolver {

    private final SupplierRepository supplierRepository;
    private final PurchaseRequisitionRepository requisitionRepository;

    public ReferenceResolver(
            SupplierRepository supplierRepository,
            PurchaseRequisitionRepository requisitionRepository) {
        this.supplierRepository = supplierRepository;
        this.requisitionRepository = requisitionRepository;
    }

    public Supplier resolveSupplier(Supplier nestedSupplier, Long rawSupplierId) {
        Long id = (nestedSupplier != null && nestedSupplier.getSupplierId() != null)
                ? nestedSupplier.getSupplierId()
                : rawSupplierId;
        if (id == null) {
            throw new BadRequestException("Supplier ID is required");
        }
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
    }

    public PurchaseRequisition resolveRequisition(PurchaseRequisition nestedRequisition, Long rawRequisitionId) {
        Long id = (nestedRequisition != null && nestedRequisition.getRequisitionId() != null)
                ? nestedRequisition.getRequisitionId()
                : rawRequisitionId;
        if (id == null) {
            throw new BadRequestException("Requisition ID is required");
        }
        return requisitionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase requisition not found with id: " + id));
    }
}
