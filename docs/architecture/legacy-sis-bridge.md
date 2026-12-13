# Requirement #10: Legacy Java/SOAP University SIS Integration (Theoretical / PPT)

## Safe Integration via Anti-Corruption Layer (ACL) & Event Bridge

```mermaid
flowchart LR
    subgraph Cloud["CampusPulse Cloud Platform"]
        PG["PostgreSQL (Course Rosters & Grades)"]
        RMQ["RabbitMQ (campus.events)"]
        ACL["SIS Anti-Corruption Layer (Node/Java Adapter Service)"]
    end

    subgraph OnPrem["On-Premise University Network"]
        VPN["Site-to-Site VPN / mTLS Tunnel"]
        GW["SOAP-to-REST Gateway + Circuit Breaker"]
        SIS["Legacy University SIS (Java / JAX-WS SOAP APIs)"]
    end

    PG -->|Outbox: final.grade.published| RMQ
    RMQ --> ACL
    ACL <-->|mTLS + Idempotency Keys| VPN <--> GW <-->|XML / SOAP| SIS
    ACL -->|Upsert Rosters & Enrollments| PG
```

### Integration Safeguards
- **Anti-Corruption Layer (ACL)**: Translates legacy SOAP XML payloads into clean JSON/domain events so legacy schemas never leak into CampusPulse.
- **Resilience**: RabbitMQ dead-letter queues + exponential backoff + circuit breaker protect the older on-premise Java/SOAP server from exam-week traffic bursts.
- **Sync Flows**:
  1. **Inbound (Nightly + Delta)**: Pulls student enrollments & course rosters from Legacy SIS into PostgreSQL.
  2. **Outbound (Event-Driven)**: Publishes finalized assignment/quiz grades back to the Legacy SIS using idempotent batch calls.
