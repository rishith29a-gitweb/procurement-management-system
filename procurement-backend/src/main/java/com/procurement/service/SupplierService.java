package com.procurement.service;

import com.procurement.entity.Supplier;
import com.procurement.exception.ConflictException;
import com.procurement.exception.DuplicateResourceException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.PurchaseOrderRepository;
import com.procurement.repository.QuotationRepository;
import com.procurement.repository.SupplierRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final QuotationRepository quotationRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public SupplierService(
            SupplierRepository supplierRepository,
            QuotationRepository quotationRepository,
            PurchaseOrderRepository purchaseOrderRepository) {
        this.supplierRepository = supplierRepository;
        this.quotationRepository = quotationRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
    }

    @Transactional(readOnly = true)
    public List<Supplier> findAll() {
        return supplierRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Supplier findById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
    }

    public Supplier create(Supplier supplier) {
        String code = supplier.getSupplierCode().trim();
        if (supplierRepository.existsBySupplierCode(code)) {
            throw new DuplicateResourceException("Supplier code already exists: " + code);
        }
        supplier.setSupplierId(null);
        supplier.setSupplierCode(code);
        if (supplier.getStatus() == null || supplier.getStatus().isBlank()) {
            supplier.setStatus("ACTIVE");
        }
        return supplierRepository.save(supplier);
    }

    public Supplier update(Long id, Supplier updated) {
        Supplier existing = findById(id);
        String code = updated.getSupplierCode().trim();
        if (supplierRepository.existsBySupplierCodeAndSupplierIdNot(code, id)) {
            throw new DuplicateResourceException("Supplier code already exists: " + code);
        }
        existing.setSupplierCode(code);
        existing.setCompanyName(updated.getCompanyName());
        existing.setContactPerson(updated.getContactPerson());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setStatus((updated.getStatus() == null || updated.getStatus().isBlank())
                ? existing.getStatus()
                : updated.getStatus());
        return supplierRepository.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        if (quotationRepository.existsBySupplierSupplierId(id)
                || purchaseOrderRepository.existsBySupplierSupplierId(id)) {
            throw new ConflictException(
                    "Cannot delete supplier " + id + " because it is referenced by quotations or purchase orders");
        }
        supplierRepository.deleteById(id);
    }
}
