package com.procurement.repository;

import com.procurement.entity.Quotation;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    boolean existsByQuotationNumber(String quotationNumber);

    boolean existsByQuotationNumberAndQuotationIdNot(String quotationNumber, Long quotationId);

    boolean existsBySupplierSupplierId(Long supplierId);

    boolean existsByRequisitionRequisitionId(Long requisitionId);

    long countByStatusIn(Collection<String> pendingStatuses);
}
