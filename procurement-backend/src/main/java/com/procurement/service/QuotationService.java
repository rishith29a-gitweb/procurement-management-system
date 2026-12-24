package com.procurement.service;

import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.Supplier;
import com.procurement.exception.DuplicateResourceException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.QuotationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final ReferenceResolver referenceResolver;

    public QuotationService(
            QuotationRepository quotationRepository,
            ReferenceResolver referenceResolver) {
        this.quotationRepository = quotationRepository;
        this.referenceResolver = referenceResolver;
    }

    @Transactional(readOnly = true)
    public List<Quotation> findAll() {
        return quotationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Quotation findById(Long id) {
        return quotationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found with id: " + id));
    }

    public Quotation create(Quotation quotation) {
        String qtnNum = quotation.getQuotationNumber().trim();
        if (quotationRepository.existsByQuotationNumber(qtnNum)) {
            throw new DuplicateResourceException("Quotation number already exists: " + qtnNum);
        }
        Supplier supplier = referenceResolver.resolveSupplier(quotation.getSupplier(), quotation.getSupplierId());
        PurchaseRequisition requisition = referenceResolver.resolveRequisition(
                quotation.getRequisition(), quotation.getRequisitionId());

        quotation.setQuotationId(null);
        quotation.setQuotationNumber(qtnNum);
        quotation.setSupplier(supplier);
        quotation.setRequisition(requisition);
        if (quotation.getStatus() == null || quotation.getStatus().isBlank()) {
            quotation.setStatus("SUBMITTED");
        }
        return quotationRepository.save(quotation);
    }

    public Quotation update(Long id, Quotation updated) {
        Quotation existing = findById(id);
        String qtnNum = updated.getQuotationNumber().trim();
        if (quotationRepository.existsByQuotationNumberAndQuotationIdNot(qtnNum, id)) {
            throw new DuplicateResourceException("Quotation number already exists: " + qtnNum);
        }
        Supplier supplier = referenceResolver.resolveSupplier(updated.getSupplier(), updated.getSupplierId());
        PurchaseRequisition requisition = referenceResolver.resolveRequisition(
                updated.getRequisition(), updated.getRequisitionId());

        existing.setQuotationNumber(qtnNum);
        existing.setSupplier(supplier);
        existing.setRequisition(requisition);
        existing.setQuotationDate(updated.getQuotationDate());
        existing.setValidityDate(updated.getValidityDate());
        existing.setQuotedAmount(updated.getQuotedAmount());
        existing.setDeliveryDays(updated.getDeliveryDays());
        existing.setStatus((updated.getStatus() == null || updated.getStatus().isBlank())
                ? existing.getStatus()
                : updated.getStatus());
        return quotationRepository.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        quotationRepository.deleteById(id);
    }
}
