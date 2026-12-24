# Procurement Management System

Full-stack Procurement Management System built with **Spring Boot 3**, **MySQL 8**, and **Angular 22** (with Bootstrap 5) for managing suppliers, product catalogs, purchase requisitions, supplier quotations, purchase orders, and live procurement KPIs.

## Tech Stack

- **Backend:** Java 21, Spring Boot 3.5.16 (Spring Web, Spring Data JPA, Bean Validation, Springdoc OpenAPI / Swagger UI)
- **Database:** MySQL 8.x (`procurement_db`) with `ON DELETE RESTRICT` foreign key constraints
- **Frontend:** Angular 22 (standalone components, reactive forms, Angular Router, HttpClient), Bootstrap 5.3.3 CDN
- **Docs & Testing:** Postman Collection v2.1 ([docs/postman_collection.json](docs/postman_collection.json)), ER Diagram ([docs/er-diagram.png](docs/er-diagram.png))

## Project Structure

```text
.
├── database/
│   └── schema.sql                 # MySQL schema & seed data
├── procurement-backend/           # Spring Boot REST API (port 8080)
├── procurement-ui/                # Angular SPA (port 4200)
├── docs/
│   ├── er-diagram.png             # Database ER diagram
│   └── postman_collection.json    # Postman v2.1 collection
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Database Setup (MySQL)

Ensure MySQL 8 is running on `localhost:3306` and load the schema and seed data:

```bash
mysql -u root -p < database/schema.sql
```

Update credentials in `procurement-backend/src/main/resources/application.properties` if your MySQL username/password differs from `root`/`root`.

### 2. Backend Setup (`procurement-backend/`)

```bash
cd procurement-backend
mvn spring-boot:run
```

- API Base URL: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Frontend Setup (`procurement-ui/`)

```bash
cd procurement-ui
npm install
ng serve
```

- App URL: `http://localhost:4200`

## API Endpoint Summary

| Resource | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `GET` | `/api/dashboard` | Summary metrics (open requisitions, pending quotations, open POs, totals, outstanding value) |
| **Suppliers** | `GET` | `/api/suppliers` | List all suppliers |
| | `GET` | `/api/suppliers/{id}` | Get supplier by ID |
| | `POST` | `/api/suppliers` | Create supplier (`409` on duplicate `supplierCode`) |
| | `PUT` | `/api/suppliers/{id}` | Update supplier |
| | `DELETE` | `/api/suppliers/{id}` | Delete supplier (`409` if referenced by quotations/POs) |
| **Products** | `GET` | `/api/products` | List all products |
| | `GET` | `/api/products/{id}` | Get product by ID |
| | `POST` | `/api/products` | Create product (`400` on invalid/negative price, `409` on duplicate SKU) |
| | `PUT` | `/api/products/{id}` | Update product |
| | `DELETE` | `/api/products/{id}` | Delete product |
| **Requisitions** | `GET` | `/api/requisitions` | List all purchase requisitions |
| | `GET` | `/api/requisitions/{id}` | Get requisition by ID |
| | `POST` | `/api/requisitions` | Create requisition |
| | `PUT` | `/api/requisitions/{id}` | Update requisition / status |
| | `DELETE` | `/api/requisitions/{id}` | Delete requisition (`409` if referenced) |
| **Quotations** | `GET` | `/api/quotations` | List all quotations |
| | `GET` | `/api/quotations/{id}` | Get quotation by ID |
| | `POST` | `/api/quotations` | Create quotation (`supplierId`, `requisitionId`) |
| | `PUT` | `/api/quotations/{id}` | Update quotation |
| | `DELETE` | `/api/quotations/{id}` | Delete quotation |
| **Purchase Orders** | `GET` | `/api/purchase-orders` | List all purchase orders |
| | `GET` | `/api/purchase-orders/{id}` | Get purchase order by ID |
| | `POST` | `/api/purchase-orders` | Create purchase order (`supplierId`, `requisitionId`) |
| | `PUT` | `/api/purchase-orders/{id}` | Update purchase order (delivery date, status, etc.) |
| | `DELETE` | `/api/purchase-orders/{id}` | Delete purchase order |

## Database ER Diagram

![ER Diagram](docs/er-diagram.png)
