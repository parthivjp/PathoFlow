# Architecture Diagram

PathoFlow is a small, two-tier pathology lab application. Angular provides the staff workspace, while a Spring Boot REST API validates requests and persists pathology data in MySQL.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer"]
        Browser["Staff web browser"]
    end
    subgraph FrontendLayer["Frontend Layer - Angular 21"]
        App["Standalone Angular application"]
        Screens["Test, order, and result screens"]
        Forms["Reactive forms and validation"]
        HttpService["Typed PathologyService"]
    end
    subgraph BackendLayer["Backend Layer - Spring Boot 3.5"]
        RestApi["Spring MVC REST controllers"]
        Validation["Jakarta request validation"]
        Services["Application services"]
        DataAccess["Spring Data JPA repositories"]
        CrossCutting["CORS and JSON error handling"]
        SeedRunner["Initial catalog seed runner"]
    end
    subgraph PersistenceLayer["Persistence Layer"]
        Entities["JPA test, order, and result entities"]
        MySQL[("MySQL pathoflow_db")]
    end
    subgraph ExternalLayer["External Assets"]
        GoogleFonts["Google Fonts Inter"]
    end

    Browser -->|"renders"| App
    App -->|"routes to"| Screens
    Screens -->|"validates input"| Forms
    Forms -->|"calls"| HttpService
    HttpService -->|"JSON over HTTP"| RestApi
    RestApi -->|"validates"| Validation
    Validation -->|"delegates"| Services
    Services -->|"queries and saves"| DataAccess
    DataAccess -->|"maps"| Entities
    Entities -->|"Hibernate SQL"| MySQL
    CrossCutting -.->|"supports API requests"| RestApi
    SeedRunner -->|"inserts defaults when empty"| DataAccess
    Browser -.->|"loads font"| GoogleFonts
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Browser UI | Angular | 21.2 | Standalone routed workspace and reusable shell. |
| Frontend language | TypeScript | 5.9 | Strict typing for screens, models, and API responses. |
| Forms and HTTP | Angular Reactive Forms, HttpClient, RxJS | Angular 21.2, RxJS 7.8 | Validated inputs and observable REST calls. |
| REST API | Spring Boot, Spring MVC | 3.5.7 | Embedded Tomcat, JSON API, validation, and CORS. |
| Runtime | Java | 25 | Backend language and runtime configured by Maven. |
| ORM and persistence | Spring Data JPA, Hibernate | Spring Boot managed | Repository access and relational entity mapping. |
| Database | MySQL | Local installation | Persistent pathology tests, orders, and results. |
| Font asset | Google Fonts Inter | Hosted service | Optional interface font with system fallback. |

### Data Storage & External Services

MySQL stores the `pathology_tests`, `test_orders`, and `test_results` tables. Orders reference tests through a many-to-one relationship; results reference orders through a unique one-to-one relationship. Hibernate updates the schema at startup, and the seed runner inserts the six sample tests only when the catalog is empty. The frontend optionally loads Inter from Google Fonts; the application data flow does not depend on external APIs, caches, or message brokers.

### Key Architectural Decisions

- Keeps Angular HTTP calls in one typed service; screen components own presentation and form state.
- Separates Spring MVC controllers, business services, repositories, DTOs, and JPA entities.
- Saves a result and changes its order status in one transaction, locking the order to prevent duplicate concurrent result entry.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cLayout["LayoutComponent"]
        cTestMaster["TestMasterComponent"]
        cTestOrder["TestOrderComponent"]
        cResultEntry["ResultEntryComponent"]
    end
    subgraph cFrontendServices["Frontend Services"]
        cPathologyService["PathologyService"]
        cToastService["ToastService"]
    end
    subgraph cApiLayer["REST Controllers"]
        cTestController["PathologyTestController"]
        cOrderController["TestOrderController"]
        cResultController["TestResultController"]
    end
    subgraph cBusinessLayer["Business Logic"]
        cTestService["PathologyTestService"]
        cOrderService["TestOrderService"]
        cResultService["TestResultService"]
    end
    subgraph cDataLayer["Data Access"]
        cTestRepository["PathologyTestRepository"]
        cOrderRepository["TestOrderRepository"]
        cResultRepository["TestResultRepository"]
        cEntities[("JPA entities and MySQL")]
    end
    subgraph cCrossCutting["Cross-Cutting"]
        cErrors["GlobalExceptionHandler"]
        cCors["CorsConfig"]
        cSeed["SeedDataConfig"]
    end

    cLayout -->|"hosts routes and notifications"| cTestMaster
    cLayout -->|"hosts routes and notifications"| cTestOrder
    cLayout -->|"hosts routes and notifications"| cResultEntry
    cTestMaster -->|"requests tests"| cPathologyService
    cTestOrder -->|"requests tests and orders"| cPathologyService
    cResultEntry -->|"requests order and result"| cPathologyService
    cTestMaster -.->|"shows feedback"| cToastService
    cTestOrder -.->|"shows feedback"| cToastService
    cResultEntry -.->|"shows feedback"| cToastService
    cPathologyService -->|"HTTP JSON"| cTestController
    cPathologyService -->|"HTTP JSON"| cOrderController
    cPathologyService -->|"HTTP JSON"| cResultController
    cTestController -->|"delegates"| cTestService
    cOrderController -->|"delegates"| cOrderService
    cResultController -->|"delegates"| cResultService
    cTestService -->|"queries"| cTestRepository
    cOrderService -->|"loads tests and orders"| cTestRepository
    cOrderService -->|"saves and lists"| cOrderRepository
    cResultService -->|"locks and updates order"| cOrderRepository
    cResultService -->|"saves and reads result"| cResultRepository
    cTestRepository -->|"persists"| cEntities
    cOrderRepository -->|"persists"| cEntities
    cResultRepository -->|"persists"| cEntities
    cSeed -->|"seeds empty catalog"| cTestRepository
    cErrors -.->|"formats API errors"| cApiLayer
    cCors -.->|"allows local browser origin"| cApiLayer
```

### Component Inventory

| Component | Layer | Type | Responsibility |
| --- | --- | --- | --- |
| `LayoutComponent` | Presentation | Angular component | Navigation, responsive shell, page heading, and shared toast outlet. |
| `TestMasterComponent` | Presentation | Angular component | Test creation, validation, and debounced search. |
| `TestOrderComponent` | Presentation | Angular component | Patient order creation and today's order queue. |
| `ResultEntryComponent` | Presentation | Angular component | Pending-order selection, result form, completed result, and print view. |
| `PathologyService` | Frontend services | Angular injectable | Typed HTTP requests to all backend API routes. |
| `ToastService` | Frontend services | Angular injectable | Timed success and error messages. |
| `PathologyTestController` | API | Spring REST controller | Test create, list, and name search endpoints. |
| `TestOrderController` | API | Spring REST controller | Order creation, today list, and single-order lookup. |
| `TestResultController` | API | Spring REST controller | Result creation and retrieval endpoints. |
| `PathologyTestService` | Business logic | Spring service | Normalizes codes, checks uniqueness, and searches tests. |
| `TestOrderService` | Business logic | Spring service | Looks up tests and generates date-based order numbers. |
| `TestResultService` | Business logic | Spring transactional service | Prevents duplicate results and completes the order atomically. |
| `PathologyTestRepository` | Data access | Spring Data repository | Persists tests and searches by case-insensitive name. |
| `TestOrderRepository` | Data access | Spring Data repository | Persists orders, lists by date, and locks orders during result entry. |
| `TestResultRepository` | Data access | Spring Data repository | Persists and finds the unique result for an order. |
| JPA entities and MySQL | Data access | ORM and database | Maps tests, orders, and results to persistent relational records. |
| `GlobalExceptionHandler` | Cross-cutting | Controller advice | Converts validation and application errors into consistent JSON. |
| `CorsConfig` | Cross-cutting | MVC configuration | Allows the local Angular origin to call `/api/**`. |
| `SeedDataConfig` | Cross-cutting | Startup runner | Adds sample tests when the catalog is empty. |
