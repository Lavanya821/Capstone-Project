# ⚡ DoConnect AI — Intelligent Discussion & Knowledge Collaboration Platform

> Capstone Project | Full-Stack MERN-style app using React + Spring Boot + AI (Claude)

---

## 🏗️ Architecture

```
doconnect/
├── frontend/          ← React 18 SPA
└── backend/           ← Spring Boot 3 REST API + WebSocket
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Java 17+
- Maven 3.8+

### 1. Start Backend

```bash
cd backend
mvn spring-boot:run
# Backend runs on http://localhost:8080
# H2 Console: http://localhost:8080/h2-console
```

### 2. Start Frontend

```bash
cd frontend
npm install
npm start
# Frontend runs on http://localhost:3000
```

### 3. Configure AI Features (Optional)

In `backend/src/main/resources/application.properties`:
```properties
app.anthropic.api-key=your-anthropic-api-key-here
```

Or set environment variable: `ANTHROPIC_API_KEY=your-key`

Without an API key, the app runs with smart fallbacks.

---

## 🔐 Demo Credentials

| Role      | Username    | Password  |
|-----------|-------------|-----------|
| Admin     | admin       | admin123  |
| Moderator | moderator   | mod123    |
| User      | user        | user123   |
| User      | alice       | user123   |
| User      | bob         | user123   |

---

## 📋 Features & Modules

### Module 1 — Authentication & JWT
- Register / Login with JWT tokens
- Role-based access: USER / MODERATOR / ADMIN
- Token stored in localStorage, sent in Authorization header
- Spring Security filter chain validates every request

### Module 2 — AI Question Recommendation
- **Smart Tag Prediction** — AI predicts tags from question content
- **Similar Questions** — keyword-based similarity matching
- **Full-text Search** — search across title and body

### Module 3 — AI Answer Assistant
- **AI Answer Generation** — Claude generates comprehensive answers
- **Grammar Enhancement** — Claude improves writing quality
- **Auto Summarization** — Claude creates concise summaries

### Module 4 — Real-Time Chat
- WebSocket via STOMP + SockJS
- Multiple chat rooms
- Live message broadcasting
- Message persistence in database

### Module 5 — AI Content Moderation
- Toxic content detection via Claude API
- Spam filtering
- Admin moderation panel (Approve / Remove / Warn)

### Module 6 — Analytics Dashboard
- KPI metrics (users, questions, answers)
- Weekly activity charts (Recharts)
- AI sentiment analysis donut chart
- Trending tags bar chart

---

## 🛠️ Tech Stack

### Frontend
| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| React Router v6 | SPA routing |
| Axios | HTTP client |
| @stomp/stompjs + SockJS | WebSocket |
| Recharts | Analytics charts |
| CSS Variables | Theming |

### Backend
| Tool | Purpose |
|------|---------|
| Spring Boot 3 | REST API framework |
| Spring Security | Auth + authorization |
| Spring WebSocket | Real-time chat |
| Spring Data JPA | ORM |
| H2 (dev) / MySQL (prod) | Database |
| JJWT 0.12 | JWT generation/validation |
| Spring WebFlux (WebClient) | Anthropic API calls |
| Lombok | Boilerplate reduction |

---

## 📡 API Endpoints

### Auth
| Method | Path | Auth |
|--------|------|------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET  | /api/auth/profile | User |

### Questions
| Method | Path | Auth |
|--------|------|------|
| GET  | /api/questions | User |
| GET  | /api/questions/:id | User |
| POST | /api/questions | User |
| PUT  | /api/questions/:id | Owner |
| DELETE | /api/questions/:id | Owner |
| GET  | /api/questions/search?q= | User |
| GET  | /api/questions/:id/similar | User |
| POST | /api/questions/predict-tags | User |
| POST | /api/questions/:id/vote | User |

### Answers
| Method | Path | Auth |
|--------|------|------|
| GET  | /api/answers/question/:id | User |
| POST | /api/answers | User |
| PUT  | /api/answers/:id | Owner |
| DELETE | /api/answers/:id | Owner |
| POST | /api/answers/:id/accept | Q-Author |
| POST | /api/answers/:id/vote | User |
| POST | /api/answers/ai-suggest | User |
| POST | /api/answers/enhance | User |
| POST | /api/answers/summarize | User |

### Chat
| Method | Path | Auth |
|--------|------|------|
| GET  | /api/chat/rooms | User |
| POST | /api/chat/rooms | User |
| GET  | /api/chat/rooms/:id/messages | User |
| WS   | /ws (STOMP) | User |
| Sub  | /topic/room/:id | User |
| Pub  | /app/chat/:id | User |

### Admin
| Method | Path | Auth |
|--------|------|------|
| GET  | /api/admin/stats | Admin/Mod |
| GET  | /api/admin/users | Admin |
| PUT  | /api/admin/users/:id/role | Admin |
| GET  | /api/admin/flagged | Admin/Mod |
| POST | /api/admin/moderate/:id | Admin/Mod |
| GET  | /api/admin/trending | Admin/Mod |

---

## 🗄️ Database Schema

```
users          → questions (author FK)
questions      → answers (question FK)
question_tags  → (join table: question_id, tag)
answers        → questions (question FK)
answers        → users (author FK)
chat_rooms     → users (created_by FK)
chat_messages  → chat_rooms (room FK)
chat_messages  → users (sender FK)
notifications  → users (recipient FK)
```

---

## 🔄 Switch to MySQL (Production)

In `application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/doconnect
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
spring.jpa.hibernate.ddl-auto=update
```

Create the database:
```sql
CREATE DATABASE doconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 📊 Rubric Coverage

| Criterion | Coverage |
|-----------|---------|
| React Component Design | Layout, QuestionCard, AnswerCard, AISuggestPanel, ChatPage |
| Routing & Navigation | React Router v6, role-based protected routes |
| Spring Boot APIs | Full CRUD for all entities with 30+ endpoints |
| Real-Time Chat | WebSocket STOMP + SockJS, room-based broadcasting |
| AI Recommendation | Tag prediction, similar questions, semantic search |
| AI Moderation | Toxic/spam detection, admin panel |
| Database Relationships | All entities with FK relationships seeded |
| JWT Security | Full JWT filter chain, role-based method security |
| Frontend-Backend Integration | Axios + proxy, auth headers, error handling |
| Validation & Error Handling | Global exception handler, form validation |
| Deployment & Documentation | This README + application.properties profiles |
