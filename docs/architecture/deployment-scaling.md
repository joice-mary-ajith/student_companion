# Requirement #9: Deployment & Scaling Strategy (Theoretical / PPT)

## Peak-Hour Exam-Week Auto-Scaling & Multi-Region HA

```mermaid
flowchart TB
    CDN["Cloudflare / CloudFront CDN (Expo Web Static Assets)"]
    GLB["Global Anycast Load Balancer + WAF"]

    subgraph R1["Primary Region (ap-south-1)"]
        ING1["API Gateway / Ingress"]
        HPA1["Kubernetes HPA: Express BFF Pods (2 -> 20 replicas on CPU/Latency)"]
        RD1["Redis Cluster (Primary + Read Replicas)"]
        RMQ1["RabbitMQ Quorum Cluster (3 Nodes)"]
        PG1["PostgreSQL Primary + Read Replica"]
        MG1["MongoDB Replica Set (3 Nodes)"]
    end

    subgraph R2["DR / Secondary Region (ap-southeast-1)"]
        HPA2["Warm Standby Express BFF Pods"]
        PG2["PostgreSQL Cross-Region Async Replica"]
        MG2["MongoDB Cross-Region Secondary"]
    end

    CDN --> GLB --> ING1 --> HPA1
    HPA1 <--> RD1
    HPA1 <--> PG1
    HPA1 <--> MG1
    HPA1 <--> RMQ1
    PG1 -.-> PG2
    MG1 -.-> MG2
    GLB -.->|Failover| HPA2
```

### Key Scaling Decisions
- **Exam-Week Traffic Spikes**: Kubernetes HPA scales Express BFF pods from 2 to 20 based on CPU (>70%) and Prometheus p95 latency (>250ms).
- **Read Offloading**: Redis absorbs 85%+ of repeated timetable and quiz-bank reads; PostgreSQL read replicas serve reporting queries.
- **Stateless WebSockets**: Socket.IO uses the Redis Pub/Sub adapter across pods so real-time room alerts reach students regardless of which BFF pod they connect to.
