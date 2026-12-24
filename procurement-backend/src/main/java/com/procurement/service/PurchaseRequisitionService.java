package com.procurement.service;

import com.procurement.entity.PurchaseRequisition;
import com.procurement.exception.ConflictException;
import com.procurement.exception.DuplicateResourceException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.PurchaseRequisitionRepository;
import com.procurement.repository.QuotationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PurchaseRequisitionService {

    private final PurchaseRequisitionRepository requisitionRepository;
    private final QuotationRepository quotationRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public PurchaseRequisitionService(
            PurchaseRequisitionRepository requisitionRepository,
            QuotationRepository quotationRepository,
            PurchaseOrderRepository purchaseOrderRepository) {
        this.requisitionRepository = requisitionRepository;
        this.quotationRepository = quotationRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
    }

    @Transactional(readOnly = true)
    public List<PurchaseRequisition> findAll() {
        return requisitionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public PurchaseRequisition findById(Long id) {
        return requisitionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase requisition not found with id: " + id));
    }

    public PurchaseRequisition create(PurchaseRequisition requisition) {
        String reqNum = requisition.getRequestNumber().trim();
        if (requisitionRepository.existsByRequestNumber(reqNum)) {
            throw new DuplicateResourceException("Request number already exists: " + reqNum);
        }
        requisition.setRequisitionId(null);
        requisition.setRequestNumber(reqNum);
        if (requisition.getStatus() == null || requisition.getStatus().isBlank()) {
            requisition.setStatus("PENDING");
        }
        return requisitionRepository.save(requisition);
    }

    public PurchaseRequisition update(Long id, PurchaseRequisition updated) {
        PurchaseRequisition existing = findById(id);
        String reqNum = updated.getRequestNumber().trim();
        if (requisitionRepository.existsByRequestNumberAndRequisitionIdNot(reqNum, id)) {
            throw new DuplicateResourceException("Request number already exists: " + reqNum);
        }
        existing.setRequestNumber(reqNum);
        existing.setRequestDate(updated.getRequestDate());
        existing.setDepartment(updated.getDepartment());
        existing.setRequestedBy(updated.getRequestedBy());
        existing.setRequiredDate(updated.getRequiredDate());
        existing.setProductName(updated.getProductName());
        existing.setQuantity(updated.getQuantity());
        existing.setEstimatedPrice(updated.getEstimatedPrice());
        existing.setStatus((updated.getStatus() == null || updated.getStatus().isBlank())
                ? existing.getStatus()
                : updated.getStatus());
        existing.setRemarks(updated.getRemarks());
        return requisitionRepository.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        if (quotationRepository.existsByRequisitionRequisitionId(id)
                || purchaseOrderRepository.existsByRequisitionRequisitionId(id)) {
            throw new ConflictException(
                    "Cannot delete requisition " + id + " because it is referenced by quotations or purchase orders");
        }
        requisitionRepository.deleteById(id);
    }
}
