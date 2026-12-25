# PharmaCore

Pharmacy management system for the Egyptian market. See [docs/ROADMAP.md](docs/ROADMAP.md) for the versions and technical plan.

## Structure
- `backend/` — Java 25, Spring Boot 4.2, PostgreSQL, Flyway
- `frontend/` — Angular 22 PWA, PrimeNG (Aura), Transloco (Arabic/English), Dexie
- `docker-compose.yml` — local PostgreSQL 18

## Run locally
Requirements: Java 25, Node.js, Docker Desktop (running).

```bash
# 1. Database
docker compose up -d

# 2. Backend (http://localhost:8080)
cd backend
./mvnw spring-boot:run

# 3. Frontend (http://localhost:4200, proxies /api and /actuator to the backend)
cd frontend
npm install
npm start
```

## Tests
```bash
cd backend && ./mvnw test        # needs Docker running (Testcontainers)
cd frontend && npx ng test --watch=false
```
