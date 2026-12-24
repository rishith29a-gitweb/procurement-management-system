package com.procurement.repository;

import com.procurement.entity.PurchaseRequisition;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition, Long> {

    boolean existsByRequestNumber(String requestNumber);

    boolean existsByRequestNumberAndRequisitionIdNot(String requestNumber, Long requisitionId);

    long countByStatusNotIn(Collection<String> closedStatuses);
}
