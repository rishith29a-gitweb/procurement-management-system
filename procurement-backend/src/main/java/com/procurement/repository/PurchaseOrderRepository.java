package com.procurement.repository;

import com.procurement.entity.PurchaseOrder;
import java.math.BigDecimal;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    boolean existsByPoNumber(String poNumber);

    boolean existsByPoNumberAndPurchaseOrderIdNot(String poNumber, Long purchaseOrderId);

    boolean existsBySupplierSupplierId(Long supplierId);

    boolean existsByRequisitionRequisitionId(Long requisitionId);

    long countByStatusNotIn(Collection<String> closedStatuses);

    @Query("SELECT COALESCE(SUM(po.totalAmount), 0) FROM PurchaseOrder po WHERE UPPER(po.status) NOT IN :closedStatuses")
    BigDecimal sumOutstandingAmountByStatusNotIn(@Param("closedStatuses") Collection<String> closedStatuses);
}
