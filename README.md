<div align="center">
  <img src="docs/pathoflow-hero.svg" alt="PathoFlow - a calm, clear workflow for pathology labs" width="100%" />
  <br />
  <strong>Pathology lab workflow, made clear.</strong>
  <br />
  Configure tests, register patient orders, and deliver completed results from one simple workspace.
</div>

<br />

> **Built for the Pathology Module assignment:** a small, demo-ready lab application with a real Angular frontend, Spring Boot REST API, and MySQL persistence.

## Start here

| What you need | Version | Why |
| --- | --- | --- |
| Node.js and npm | Node 24.12 works with this project | Angular frontend |
| JDK | 17 or later | Compile and run the Java 17 backend |
| Maven | 3.9+ | Build and run Spring Boot |
| MySQL | Running on `localhost:3306` | Store tests, orders, and results |

### 1. Set the database password

Set the `DB_PASSWORD` environment variable in the terminal where you will run the backend. The checked-in value remains a placeholder, so the real database password is not stored in Git.

```properties
spring.datasource.password=${DB_PASSWORD:YOUR_PASSWORD}
```

PowerShell (current terminal only):

```powershell
$env:DB_PASSWORD = "your-local-mysql-password"
```

The configured JDBC URL creates `pathoflow_db` if it does not exist. Hibernate updates the schema on startup.

### 2. Start the API

In a terminal:

```powershell
cd backend
mvn spring-boot:run
```

The Spring Boot embedded Tomcat server listens at `http://localhost:8080`. On an empty test catalog, startup seeds six sample tests.

### 3. Start the frontend

In a second terminal at the repository root:

```powershell
npm install
npm start
```

Open [`http://localhost:4200`](http://localhost:4200). Create a test first, then an order, then enter and print its result.

> Frontend build: `npm run build`. Change the API URL in [`src/environments/environment.ts`](src/environments/environment.ts) if the backend is hosted elsewhere.

## The workflow

```text
Test Master  ->  Test Orders  ->  Result Entry  ->  Print / Save as PDF
    define         register        record result       share report
```

| Screen | Route | What you do |
| --- | --- | --- |
| Test Master | [`/tests`](http://localhost:4200/tests) | Add and search tests, with sample type, reference range, and price. |
| Test Orders | [`/orders`](http://localhost:4200/orders) | Register a patient, select a test, and review today's queue. |
| Result Entry | [`/results`](http://localhost:4200/results) | Pick a pending order, record a result, and mark it complete. |
| Order result | `/results/:orderId` | Review its reference range or print the completed report. |

## How the pieces fit together

The browser UI is an Angular standalone app. Its screens call one typed API service; Spring MVC validates the requests, services apply lab rules, Spring Data JPA persists the related records, and MySQL stores them.

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    Patient["Lab staff in browser"]
    Angular["PathoFlow Angular app"]
    Api["Spring Boot REST API"]
    Jpa["Spring Data JPA"]
    Database[("MySQL pathoflow_db")]
    Patient -->|"uses screens"| Angular
    Angular -->|"JSON over HTTP"| Api
    Api -->|"reads and writes"| Jpa
    Jpa -->|"SQL"| Database
```

For the detailed layer and component diagrams, see the [architecture guide](.github/modernize/assessment/engines/facts/architecture-diagram.md).

### Technical overview

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | Angular 21.2, TypeScript 5.9, RxJS | Standalone screens, routes, reactive forms, typed API client, loading and toast states. |
| HTTP API | Spring Boot 3.5.7, Java 17, Spring MVC | REST endpoints, request validation, CORS, and consistent JSON errors. |
| Business logic | Spring services, Jakarta transactions | Test/order rules and atomic result entry. |
| Persistence | Spring Data JPA, Hibernate, MySQL Connector/J | Entity relationships, sorting, search, locking, and SQL mapping. |
| Database | MySQL, `pathoflow_db` | Durable test, order, and result records. |

**Data model:** A test order refers to one pathology test (`many orders to one test`). A result belongs to one order (`one result per order`). Unique constraints protect test codes, generated order numbers, and result-to-order links. Orders move from `PENDING` to `COMPLETED` when their result is saved.

**Reliability details:** The result service locks the order while checking and saving a result, then updates its status in the same transaction. The catalog code is normalized to uppercase. API errors include a readable message; validation responses also include field-level errors.

## REST API at a glance

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/tests` | List tests; add `?name=cbc` to search by name. |
| `POST` | `/tests` | Create a test. |
| `POST` | `/orders` | Create an order; the API assigns its order number. |
| `GET` | `/orders/today` | List today's orders, newest first. |
| `GET` | `/orders/{id}` | Load one order and its test for result entry. |
| `POST` | `/orders/{id}/result` | Record a result and complete its order. |
| `GET` | `/orders/{id}/result` | Read a result; returns `404` until one exists. |

Detailed JSON examples, expected status codes, and copy-ready cURL checks—including duplicate and validation cases—are in [`backend/README.md`](backend/README.md).

## Project map

```text
PathoFlow/
├── src/
│   ├── app/
│   │   ├── layout/          # Navigation shell and page header
│   │   ├── test-master/     # Test catalog screen
│   │   ├── test-order/      # Patient order screen
│   │   ├── result-entry/    # Result entry and printable report
│   │   ├── services/        # Typed HTTP requests
│   │   └── models/          # API data types
│   └── environments/       # Frontend API base URL
├── backend/
│   ├── src/main/java/com/pathoflow/api/
│   │   ├── controller/     # REST endpoints
│   │   ├── service/        # Business rules and transactions
│   │   ├── repository/     # Spring Data persistence
│   │   ├── entity/         # JPA database model
│   │   ├── dto/            # Validated request and response types
│   │   ├── exception/      # JSON API error handling
│   │   └── config/         # CORS and initial sample data
│   └── src/main/resources/ # MySQL and JPA settings
└── docs/                   # Readme visual
```

## Explaining the code in an assessment

1. A user action in a standalone screen calls `PathologyService`.
2. The service sends a typed HTTP request to the Spring MVC controller.
3. Spring validates the DTO before the controller delegates to a service.
4. The service applies business rules and uses a repository inside a transaction when needed.
5. Hibernate maps entities to MySQL; Spring returns JSON for Angular to display.

## Notes

- CORS allows the Angular development origin `http://localhost:4200`.
- Dates and generated order numbers use the `Asia/Kolkata` lab timezone.
- Result reports use the browser print dialog; choose **Save as PDF** for a PDF copy.
- The backend intentionally relies on your locally running MySQL; there is no Docker or in-memory database setup.
