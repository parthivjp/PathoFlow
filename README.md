# PathoFlow

PathoFlow is a small Angular pathology-lab frontend for the assessment workflow: configure pathology tests, register today's patient orders, and enter or view completed results. The screens follow the supplied Pathology Module assignment and use the Spring Boot REST contract below.

## Frontend setup and run

Prerequisites: Node.js 20.19+, 22.12+, or 24.0+ and npm. This project uses Angular 21.2 so it can also be built with the Node 24.12 runtime used during development.

To scaffold a fresh Angular project with the same standalone and strict settings:

```bash
npx @angular/cli@21.2.31 new pathoflow --standalone --routing --style css --strict
cd pathoflow
```

Angular CLI can scaffold a standalone component with:

```bash
ng g c example --standalone --skip-tests
```

The PathoFlow screens are already included in this repository; the scaffolding commands above are examples for a fresh project.

From this repository, install and start the frontend:

```bash
npm install
npx ng serve
```

Open `http://localhost:4200`. To create a production build, run `npx ng build`.

## API base URL

The API base URL is defined once in [src/environments/environment.ts](src/environments/environment.ts):

```ts
apiBaseUrl: 'http://localhost:8080/api',
```

Change that value to point at another backend. The backend must allow browser requests from the frontend origin (normally `http://localhost:4200`) through CORS.

## Frontend flow

Each screen is a standalone Angular component. Reactive forms validate input and manage submit state; components call `PathologyService`, which owns every `HttpClient` request and returns typed RxJS observables. Loading indicators show while requests are in flight, errors are converted to readable toast messages, and successful writes refresh the relevant list.

- **Test Master** searches the test catalog after a 300 ms pause and posts validated test details.
- **Test Orders** loads the catalog and today's orders, posts new orders, and filters the current order list in the browser.
- **Result Entry** lists pending orders or loads the selected order's result; a pending order's expected `404` result response opens the entry form. Saving posts the result, after which the returned completed result is shown and can be printed or saved as PDF from the browser print dialog.

The layout keeps navigation, the page title/date, responsive mobile navigation, and notifications outside the individual screens. Routes are `/tests`, `/orders`, `/results`, and `/results/:orderId`; the default route redirects to `/tests`.

## Backend contract and assumptions

The frontend expects the backend to implement:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/tests` | List tests; optional `?name={text}` filters by name |
| `POST` | `/api/tests` | Create a test |
| `POST` | `/api/orders` | Create an order from `{ patientName, phone, testId, orderDate }` |
| `GET` | `/api/orders/today` | List today's orders |
| `POST` | `/api/orders/{id}/result` | Save `{ resultValue, technicianNotes }` and complete the order |
| `GET` | `/api/orders/{id}/result` | Read a result; `404` means no result has been entered |

Assumptions: JSON properties use the camel-case field names in the API contract; created orders include the generated `orderNumber` and nested `test` object; dates can be parsed by the browser; and the today-orders response contains the order details needed by the result screen. The given API has no single-order details endpoint, so `/results/:orderId` resolves the order from `/api/orders/today`. If an order must be opened after it is no longer returned by that endpoint, the backend will need a `GET /api/orders/{id}` endpoint. No frontend-only mock data or fallback persistence is enabled.
