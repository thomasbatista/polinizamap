# PolinizaMap

**PolinizaMap** is a collaborative platform for monitoring and documenting pollinator wildlife. It allows citizens to report sightings of pollinating animals, such as bees, butterflies, and hummingbirds, while researchers and administrators help ensure the quality and reliability of the collected data.

The platform provides an interactive map where users can explore wildlife sightings, filter records by species and region, and contribute new observations. It also includes a validation workflow and administrative tools for managing species and geographic regions.

The project was developed as the final assignment for the Web Development 3 (CJOWEB3) course at the Federal Institute of São Paulo (IFSP), Campos do Jordão campus.

## Features

- **User authentication:** Account registration and login with JWT-based authentication.
- **Interactive map:** Explore wildlife sightings through a map powered by Leaflet.
- **Sightings management:** Register, edit, and delete wildlife observations according to user permissions.
- **Advanced filtering:** Filter sightings by species, region, and validation status.
- **Observation validation:** Researchers and administrators can review, approve, or reject pending sightings, including validation notes.
- **Species management:** Administrators can create, update, and remove species.
- **Region management:** Administrators can manage the geographic regions available on the platform.
- **Role-based access control:** Different permissions and features are available depending on the user's role.
- **Accessible observation list:** An alternative text-based view of sightings complements the interactive map.

## User Roles and Permissions

The platform supports three user roles:

| Action | Citizen | Researcher | Admin |
|---|---|---|---|
| View sightings | Own sightings | All sightings | All sightings |
| Register sightings | Yes | Yes | Yes |
| Edit sightings | Own, if pending | Own, if pending | Own, if pending |
| Delete sightings | Own, if pending | Own, if pending | Any sighting |
| Validate sightings | No | Yes | Yes |
| Manage species and regions | No | No | Yes |

Additional rules:
- Species and regions associated with existing sightings cannot be deleted.
- Accounts created through the registration page are automatically assigned the `CIDADAO` role.

## Technology Stack

The project uses a full-stack architecture, with a separate frontend and backend communicating through a REST API.

**Frontend**
- Angular 22
- TypeScript
- Tailwind CSS
- Leaflet
- RxJS

**Backend**
- Java 17
- Spring Boot
- Spring Security
- JWT
- REST API

**Database and Tools**
- PostgreSQL
- Flyway
- Docker
- Maven

## Project Architecture

```text
PolinizaMap/
├── backend/
│   ├── src/
│   │   └── main/
│   ├── docker-compose.yml
│   └── pom.xml
│
└── frontend/
    ├── src/
    │   └── app/
    │       ├── core/
    │       ├── shared/
    │       └── features/
    └── package.json
```

The application follows a client-server architecture:

- **Frontend:** Provides the user interface, map visualization, forms, and navigation.
- **Backend:** Handles business rules, authentication, authorization, data validation, and API endpoints.
- **Database:** Stores users, species, geographic regions, and wildlife sightings.

## Getting Started

### Prerequisites

- Node.js 22.22.3 or later (or 24.15+ / 26+).
- Java 17.
- Docker.
- npm.

### 1. Clone the repository

```bash
git clone https://github.com/thomasbatista/polinizamap.git
cd polinizamap
```

### 2. Start the backend and database

```bash
cd backend
docker compose up -d
```

Set the `JWT_KEY` environment variable with a long, random secret. The backend requires this variable to start.

**PowerShell:**

```powershell
$env:JWT_KEY = "your-long-random-secret"
./mvnw spring-boot:run
```

**Bash:**

```bash
export JWT_KEY="your-long-random-secret"
./mvnw spring-boot:run
```

The backend API will be available at:

- API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html

By default, the API accepts requests from `http://localhost:4200`.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm start
```

Access the application at:

http://localhost:4200

## Demo Accounts

The following accounts are automatically created through Flyway database migrations. All accounts share the same password.

| Email | Password | Role |
|---|---|---|
| visitante@polinizamap.com | polinizamap123 | CIDADAO |
| pesquisador.demo@polinizamap.com | polinizamap123 | PESQUISADOR |
| admin.demo@polinizamap.com | polinizamap123 | ADMIN |

**Suggested testing workflow:**

1. Log in as a citizen and register a new wildlife sighting.
2. Log in as a researcher and approve or reject the pending sighting.
3. Log in as an administrator and explore the species and region management features.

## Frontend Structure

```text
src/app/
├── core/          # Guards, interceptors, models, and services
├── shared/        # Navbar, location picker, and Leaflet icon configuration
└── features/
    ├── auth/          # Login and registration
    ├── map/           # Map, filters, and sightings list
    ├── avistamentos/  # Create, edit, and validate sightings
    ├── admin/         # Species and region management
    └── not-found/     # 404 page
```

## Running Tests

**Frontend:**

```bash
cd frontend
npm test
npm run build
```

**Backend:**

```bash
cd backend
./mvnw test
```

---

Developed as an academic project at **IFSP – Federal Institute of São Paulo, Campos do Jordão**.
