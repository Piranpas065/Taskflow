# TaskFlow - Spring Boot Task Manager

A REST API task manager built with **Java 17 + Spring Boot 3 + PostgreSQL**, ready for **Docker** and **AWS** deployment.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/{id}` | Get task by ID |
| GET | `/api/tasks/status/{status}` | Filter by status (TODO, IN_PROGRESS, DONE) |
| GET | `/api/tasks/search?q=keyword` | Search tasks |
| GET | `/api/tasks/stats` | Get dashboard stats |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| PATCH | `/api/tasks/{id}/status` | Update status only |
| DELETE | `/api/tasks/{id}` | Delete task |

## Run Locally (H2 in-memory DB)

```bash
mvn spring-boot:run
```
Open http://localhost:8080/api/tasks

## Run with Docker + PostgreSQL

```bash
docker-compose up --build
```

## Deploy to AWS

### Option 1: AWS Elastic Beanstalk
1. Create ECR repo: `aws ecr create-repository --repository-name taskflow`
2. Build & push image (see `buildspec.yml`)
3. Create EB environment with Docker platform
4. Set env vars: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`

### Option 2: AWS ECS (Fargate)
1. Push image to ECR
2. Create ECS task definition using the Docker image
3. Create an RDS PostgreSQL instance
4. Configure security groups and env vars

### Option 3: AWS EC2
1. Launch EC2 instance with Docker installed
2. `scp docker-compose.yml` to the instance
3. Run `docker-compose up -d`

## Health Check
```
GET /actuator/health
```
