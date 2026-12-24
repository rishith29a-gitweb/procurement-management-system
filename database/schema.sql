-- Procurement Management System - Database Schema & Seed Data
-- Engine: MySQL 8.x (InnoDB)

CREATE DATABASE IF NOT EXISTS procurement_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE procurement_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS purchase_orders;
DROP TABLE IF EXISTS quotations;
DROP TABLE IF EXISTS purchase_requisitions;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS suppliers;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Suppliers
CREATE TABLE suppliers (
    supplier_id     BIGINT          NOT NULL AUTO_INCREMENT,
    supplier_code   VARCHAR(30)     NOT NULL,
    company_name    VARCHAR(150)    NOT NULL,
    contact_person  VARCHAR(100)    NOT NULL,
    email           VARCHAR(150)    NOT NULL,
    phone           VARCHAR(30)     NOT NULL,
    address         VARCHAR(255)    NOT NULL,
    city            VARCHAR(100)    NOT NULL,
    status          VARCHAR(30)     NOT NULL DEFAULT 'ACTIVE',
    PRIMARY KEY (supplier_id),
    CONSTRAINT uq_suppliers_code UNIQUE (supplier_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Products
CREATE TABLE products (
    product_id      BIGINT          NOT NULL AUTO_INCREMENT,
    sku             VARCHAR(50)     NOT NULL,
    product_name    VARCHAR(150)    NOT NULL,
    description     VARCHAR(500)    NOT NULL,
    unit            VARCHAR(30)     NOT NULL,
    standard_price  DECIMAL(12, 2)  NOT NULL,
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    PRIMARY KEY (product_id),
    CONSTRAINT uq_products_sku UNIQUE (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Purchase Requisitions
CREATE TABLE purchase_requisitions (
    requisition_id  BIGINT          NOT NULL AUTO_INCREMENT,
    request_number  VARCHAR(40)     NOT NULL,
    request_date    DATE            NOT NULL,
    department      VARCHAR(100)    NOT NULL,
    requested_by    VARCHAR(100)    NOT NULL,
    required_date   DATE            NOT NULL,
    product_name    VARCHAR(150)    NOT NULL,
    quantity        INT             NOT NULL,
    estimated_price DECIMAL(12, 2)  NOT NULL,
    status          VARCHAR(30)     NOT NULL DEFAULT 'PENDING',
    remarks         VARCHAR(500),
    PRIMARY KEY (requisition_id),
    CONSTRAINT uq_requisitions_number UNIQUE (request_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Quotations
CREATE TABLE quotations (
    quotation_id     BIGINT          NOT NULL AUTO_INCREMENT,
    quotation_number VARCHAR(40)     NOT NULL,
    supplier_id      BIGINT          NOT NULL,
    requisition_id   BIGINT          NOT NULL,
    quotation_date   DATE            NOT NULL,
    validity_date    DATE            NOT NULL,
    quoted_amount    DECIMAL(12, 2)  NOT NULL,
    delivery_days    INT             NOT NULL,
    status           VARCHAR(30)     NOT NULL DEFAULT 'SUBMITTED',
    PRIMARY KEY (quotation_id),
    CONSTRAINT uq_quotations_number UNIQUE (quotation_number),
    CONSTRAINT fk_quotations_supplier
        FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_quotations_requisition
        FOREIGN KEY (requisition_id) REFERENCES purchase_requisitions (requisition_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Purchase Orders
CREATE TABLE purchase_orders (
    purchase_order_id      BIGINT          NOT NULL AUTO_INCREMENT,
    po_number              VARCHAR(40)     NOT NULL,
    supplier_id            BIGINT          NOT NULL,
    requisition_id         BIGINT          NOT NULL,
    order_date             DATE            NOT NULL,
    expected_delivery_date DATE            NOT NULL,
    total_amount           DECIMAL(12, 2)  NOT NULL,
    status                 VARCHAR(30)     NOT NULL DEFAULT 'ISSUED',
    PRIMARY KEY (purchase_order_id),
    CONSTRAINT uq_purchase_orders_number UNIQUE (po_number),
    CONSTRAINT fk_purchase_orders_supplier
        FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_purchase_orders_requisition
        FOREIGN KEY (requisition_id) REFERENCES purchase_requisitions (requisition_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sample Seed Data (3 rows per table)
-- ============================================================

INSERT INTO suppliers (supplier_code, company_name, contact_person, email, phone, address, city, status) VALUES
('SUP-1001', 'Bharat Industrial Fasteners Pvt Ltd', 'Rajesh Kulkarni', 'sales@bharatfasteners.in', '+91-22-40128900', 'Plot 42, MIDC Industrial Area, Andheri East', 'Mumbai', 'ACTIVE'),
('SUP-1002', 'Deccan Precision Valves & Fittings', 'Ananya Rao', 'ananya.rao@deccanvalves.com', '+91-80-26547120', 'No. 18, Peenya Phase II', 'Bengaluru', 'ACTIVE'),
('SUP-1003', 'Apex Electrical Switchgear Co.', 'Vikram Mehta', 'v.mehta@apexswitchgear.in', '+91-44-28154430', '75 Guindy Industrial Estate', 'Chennai', 'ACTIVE');

INSERT INTO products (sku, product_name, description, unit, standard_price, active) VALUES
('SKU-STL-001', 'High-Tensile Hex Bolt M16x80', 'ISO 4014 Grade 10.9 hot-dip galvanized structural hex bolt', 'BOX', 2450.00, TRUE),
('SKU-VLV-002', 'SS316 Flanged Gate Valve 100mm', 'Class 150 stainless steel flanged industrial gate valve', 'UNIT', 18750.00, TRUE),
('SKU-ELC-003', '3-Phase Industrial MCCB 250A', '415V AC molded case circuit breaker with thermal-magnetic trip', 'UNIT', 14200.00, TRUE);

INSERT INTO purchase_requisitions (request_number, request_date, department, requested_by, required_date, product_name, quantity, estimated_price, status, remarks) VALUES
('PR-2026-001', '2026-12-01', 'Structural Fabrication', 'Suresh Nair', '2026-12-20', 'High-Tensile Hex Bolt M16x80', 40, 98000.00, 'APPROVED', 'Required for Substation Bay-4 steel erection'),
('PR-2026-002', '2026-12-05', 'Piping & Utilities', 'Meera Krishnan', '2026-12-28', 'SS316 Flanged Gate Valve 100mm', 12, 225000.00, 'QUOTED', 'Cooling water header replacement lot'),
('PR-2026-003', '2026-12-10', 'Electrical Systems', 'Karthik Hegde', '2027-01-05', '3-Phase Industrial MCCB 250A', 15, 213000.00, 'PENDING', 'Control panel upgrade for Assembly Line 2');

INSERT INTO quotations (quotation_number, supplier_id, requisition_id, quotation_date, validity_date, quoted_amount, delivery_days, status) VALUES
('QTN-2026-101', 1, 1, '2026-12-03', '2026-12-31', 94800.00, 7, 'ACCEPTED'),
('QTN-2026-102', 2, 2, '2026-12-08', '2027-01-10', 219600.00, 14, 'SUBMITTED'),
('QTN-2026-103', 3, 3, '2026-12-12', '2027-01-15', 208500.00, 10, 'UNDER_REVIEW');

INSERT INTO purchase_orders (po_number, supplier_id, requisition_id, order_date, expected_delivery_date, total_amount, status) VALUES
('PO-2026-501', 1, 1, '2026-12-05', '2026-12-15', 94800.00, 'DELIVERED'),
('PO-2026-502', 2, 2, '2026-12-11', '2026-12-26', 219600.00, 'ISSUED'),
('PO-2026-503', 3, 3, '2026-12-14', '2026-12-29', 208500.00, 'CONFIRMED');
