# Orbit People frontend

Independent React + Vite frontend for the Employee Management System. It lives in this folder and does not change the Spring Boot app, database, REST API, or deployment configuration.

## Run locally

```bash
npm install
npm run dev
```

Vite runs at `http://localhost:5173` by default.

## Data modes

The app starts in **sample preview mode** (`VITE_DATA_MODE=sample`). The clearly labeled preview uses illustrative people records stored in the browser's local storage; it does not read or write the backend.

To connect employee directory operations to the existing API, create a `.env` file based on `.env.example`:

```dotenv
VITE_DATA_MODE=api
VITE_API_BASE_URL=http://localhost:8080
```

API mode uses Axios for `GET /api/employees`, `GET /api/employees/{id}`, `POST /api/employees`, `PUT /api/employees/{id}`, and `DELETE /api/employees/{id}`. The employee service sends only the fields supported by the current API (`name`, `email`, `department`, `salary`). The API must be running and allow requests from the frontend origin; backend and CORS configuration are intentionally outside this frontend project.

Dashboard activity and growth history, and the attendance, leave, payroll, performance, and reports previews, are illustrative sample content. They are labeled as such and are not represented as API data.

## Build

```bash
npm run build
```
