# PathoFlow Backend

Spring Boot REST API for the PathoFlow pathology test, patient order, and result-entry workflows.

## Prerequisites

- JDK 17 or later
- Maven 3.9 or later
- MySQL running on `localhost:3306`

The backend uses Spring Boot's embedded Tomcat on port `8080`. It does not require Docker or a separate web server.

## Project structure

```text
backend/
â”œâ”€â”€ pom.xml
â”œâ”€â”€ README.md
â””â”€â”€ src/main/
    â”œâ”€â”€ java/com/pathoflow/api/
    â”‚   â”œâ”€â”€ PathoFlowApplication.java
    â”‚   â”œâ”€â”€ config/
    â”‚   â”‚   â”œâ”€â”€ CorsConfig.java
    â”‚   â”‚   â””â”€â”€ SeedDataConfig.java
    â”‚   â”œâ”€â”€ controller/
    â”‚   â”‚   â”œâ”€â”€ PathologyTestController.java
    â”‚   â”‚   â”œâ”€â”€ TestOrderController.java
    â”‚   â”‚   â””â”€â”€ TestResultController.java
    â”‚   â”œâ”€â”€ dto/
    â”‚   â”‚   â”œâ”€â”€ OrderRequest.java
    â”‚   â”‚   â”œâ”€â”€ ResultRequest.java
    â”‚   â”‚   â”œâ”€â”€ TestRequest.java
    â”‚   â”‚   â””â”€â”€ TestResultResponse.java
    â”‚   â”œâ”€â”€ entity/
    â”‚   â”‚   â”œâ”€â”€ OrderStatus.java
    â”‚   â”‚   â”œâ”€â”€ PathologyTest.java
    â”‚   â”‚   â”œâ”€â”€ TestOrder.java
    â”‚   â”‚   â””â”€â”€ TestResult.java
    â”‚   â”œâ”€â”€ exception/
    â”‚   â”‚   â”œâ”€â”€ ApiErrorResponse.java
    â”‚   â”‚   â”œâ”€â”€ DuplicateResourceException.java
    â”‚   â”‚   â”œâ”€â”€ GlobalExceptionHandler.java
    â”‚   â”‚   â””â”€â”€ ResourceNotFoundException.java
    â”‚   â”œâ”€â”€ repository/
    â”‚   â”‚   â”œâ”€â”€ PathologyTestRepository.java
    â”‚   â”‚   â”œâ”€â”€ TestOrderRepository.java
    â”‚   â”‚   â””â”€â”€ TestResultRepository.java
    â”‚   â””â”€â”€ service/
    â”‚       â”œâ”€â”€ PathologyTestService.java
    â”‚       â”œâ”€â”€ TestOrderService.java
    â”‚       â””â”€â”€ TestResultService.java
    â””â”€â”€ resources/
        â””â”€â”€ application.properties
```

## Configure and run

Set the `DB_PASSWORD` environment variable in the same terminal before launching the application. This keeps the local MySQL password out of tracked files.

```properties
spring.datasource.password=${DB_PASSWORD:YOUR_PASSWORD}
```

PowerShell:

```powershell
$env:DB_PASSWORD = "your-local-mysql-password"
```

From the `backend` directory, start the API:

```bash
mvn spring-boot:run
```

JPA creates the `pathoflow_db` database when needed and updates the three entity tables. The seed runner adds the six sample pathology tests only when `pathology_tests` has no rows. The API allows requests from Angular at `http://localhost:4200`.

## API

All paths are rooted at `http://localhost:8080/api`.

| Method | Path | Success |
| --- | --- | --- |
| `GET` | `/tests` | `200`, tests sorted by name |
| `GET` | `/tests?name=cbc` | `200`, case-insensitive partial name search |
| `POST` | `/tests` | `201`, created test |
| `POST` | `/orders` | `201`, created order with generated order number |
| `GET` | `/orders/today` | `200`, today's orders, newest first |
| `GET` | `/orders/{id}` | `200`, order with nested test |
| `POST` | `/orders/{id}/result` | `201`, result; order is completed atomically |
| `GET` | `/orders/{id}/result` | `200`, result or `404` when not entered |

Test request:

```json
{
  "name": "Hemoglobin",
  "code": "hb01",
  "sampleType": "Blood",
  "normalRange": "13.0 - 17.0 g/dL",
  "price": 220.00
}
```

The code is stored as trimmed uppercase (`HB01`). Reusing a code returns `409`.

Order request:

```json
{
  "patientName": "Asha Patel",
  "phone": "9876543210",
  "testId": 1,
  "orderDate": null
}
```

`orderDate` is optional and defaults to today's date in `Asia/Kolkata`. The order number is `ORD-yyyyMMdd-<id padded to at least four digits>`.

Result request:

```json
{
  "resultValue": "14.2 g/dL",
  "technicianNotes": "Within reference range."
}
```

Posting a result a second time returns `409`. Invalid request bodies return `400`; missing resources return `404`. Error bodies include `timestamp`, `status`, `error`, and `message`; validation errors also include a `fieldErrors` map.

## cURL smoke tests

Run against the started API. Use the actual IDs returned by the create requests if they are not `1` and `2`.

```bash
# Create a test; repeat this request for the duplicate-code 409 check.
curl -i -X POST http://localhost:8080/api/tests -H "Content-Type: application/json" -d "{\"name\":\"Hemoglobin\",\"code\":\"HB01\",\"sampleType\":\"Blood\",\"normalRange\":\"13.0 - 17.0 g/dL\",\"price\":220.00}"

# Search by part of the test name.
curl -i "http://localhost:8080/api/tests?name=hemo"

# Create an order. Record the returned id and orderNumber.
curl -i -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" -d "{\"patientName\":\"Asha Patel\",\"phone\":\"9876543210\",\"testId\":1,\"orderDate\":null}"

# Today's orders and a single order.
curl -i http://localhost:8080/api/orders/today
curl -i http://localhost:8080/api/orders/1

# Enter a result, then repeat for the result-already-entered 409 check.
curl -i -X POST http://localhost:8080/api/orders/1/result -H "Content-Type: application/json" -d "{\"resultValue\":\"14.2 g/dL\",\"technicianNotes\":\"Within reference range.\"}"
curl -i -X POST http://localhost:8080/api/orders/1/result -H "Content-Type: application/json" -d "{\"resultValue\":\"14.2 g/dL\",\"technicianNotes\":\"Duplicate attempt.\"}"

# Retrieve the completed result.
curl -i http://localhost:8080/api/orders/1/result

# Create another order and request its result before entry; expected 404.
curl -i -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" -d "{\"patientName\":\"Ravi Shah\",\"phone\":\"9876543210\",\"testId\":1}"
curl -i http://localhost:8080/api/orders/2/result

# Invalid phone; expected 400 and a fieldErrors map.
curl -i -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" -d "{\"patientName\":\"Asha Patel\",\"phone\":\"123\",\"testId\":1}"
```

## Assessment flow

1. A REST controller maps the endpoint, validates its request DTO, and calls the service.
2. The service enforces business rules and transaction boundaries.
3. Spring Data JPA repositories load or persist entities.
4. Hibernate maps entity relationships to relational foreign keys and unique constraints.
5. MySQL persists the records; Spring serializes entities or response DTOs back to JSON.
