# CampusPulse — System Overview Architecture

```mermaid
flowchart LR
    subgraph Client["Cross-Platform Expo App (Web, Android, iOS)"]
        M1["Module 1: Timetable & Assignments"]
        M2["Module 2: Quiz Lab"]
        M3["Module 3: Doubt Forum"]
    end

    BFF["Node.js + Express BFF (REST + JWT/RBAC + Upload Scan + /metrics)"]
    WS["Socket.IO Push Server"]

    subgraph Data["Polyglot Persistence & Cache"]
        PG["PostgreSQL (Users, Timetables, Assignments, Outbox)"]
        MG["MongoDB (Doubts, Quiz Banks, Attempt Logs)"]
        RD["Redis (Timetable & Quiz Cache)"]
    end

    subgraph Events["Event Streaming & CDC"]
        CDC["Outbox CDC Poller"]
        RMQ["RabbitMQ (campus.events)"]
    end

    subgraph Obs["Observability"]
        PROM["Prometheus"]
        GRAF["Grafana + Alert Rules"]
    end

    M1 & M2 & M3 --> BFF
    WS --> M1 & M2 & M3
    BFF <--> RD
    BFF <--> PG
    BFF <--> MG
    PG --> CDC --> RMQ --> BFF
    RMQ --> WS
    PROM --> BFF
    GRAF --> PROM
```
