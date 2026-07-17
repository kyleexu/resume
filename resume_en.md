# Zhongjian Xu

Java Development Engineer · [zjxu97@gmail.com](mailto:zjxu97@gmail.com) · +86 18971672214

## Education

**Heilongjiang University｜Electronic Information Engineering｜2016.9 — 2020.6**

## Work Experience

**OSL｜Liquidity｜Java Development Engineer｜2026.4 — 2026.7**

**Tiger Brokers｜YAX Exchange｜Java Engineer｜2023.6 — 2026.4**

**Meituan｜Hotel Business Unit｜Backend Developer｜2021.6 — 2023.3**

**Xiaomi｜New Retail Business Unit｜Software Engineer｜2020.7 — 2021.5**

## Projects

### Market Making System

@OSL　Java, Spring Boot, Kafka, WebSocket, gRPC, Apollo  
**2026.4 — 2026.7**

**Summary:** Contributed to building a next-generation market making and liquidity system, focusing on hedge flow development and matching engine integration, while supporting day-to-day operations of existing modules.

- **Matching Engine Integration:** Participated in matching system integration, assisting with joint debugging of virtual account adjustments, hedge order placement/cancellation, and trade settlement APIs.
- **Hedge Flow:** Participated in post-trade hedge flow development, helping implement internal matching order placement and deviation-based routing to external matching.
- **Operations:** Investigated hedge pipeline anomalies, collaborated with business teams on troubleshooting and integration support, and fixed system defects.

### Liquidity & Hedging

@Tiger Brokers　Spring Boot, Kafka, WebSocket, Redis  
**2024.9 — 2026.1**

**Summary:** Built a liquidity trading system enabling clients to exchange with multiple LPs, covering the full pipeline of RFQ quoting, order execution, internal/external hedging, and exposure settlement.

- **RFQ & Order Placement:** Cached RFQ results in Redis with expiry validation; selected optimal quotes across LPs with markup; served clients via both REST and WebSocket.
- **Multi-LP Price Engine:** Integrated 10+ liquidity sources, cleaned and normalized price data into a unified PriceLadder for push; supported synthetic pairs and chained cross-currency quoting.
- **Hedge Flow:** Orchestrated hedge pipelines covering close-out, position management, and external hedging; persisted pipeline context for checkpoint recovery and order state tracking.
- **Risk Controls:** Validated bidirectional exposure limits; detected and alerted on top-of-book inversions, jump deviations, and missing quotes; supported LP circuit breakers.
- **Scheduled Position Hedging:** Periodically scanned the position pool, aggregated multi-tenant exposure, compared LP quotes against cost, and triggered external LP hedges when profit or stop-loss thresholds were met.

### Exchange Market Data System

@Tiger Brokers　Flink, Kafka, Redis, DynamoDB, WebSocket, MQTT, Thrift  
**2023.8 — 2025.3**

**Summary:** Built a unified market data platform integrating internal matching engine and external exchange feeds, providing real-time data services for trading, risk, and frontend.

- **Internal Market Data Computation:** Consumed matching engine trade streams and computed ticker, candle, and orderbook data in real time with Flink.
- **External Market Data Integration:** Subscribed to major exchange feeds via WebSocket and brought them into a unified risk framework.
- **Tiered Processing:** MQTT for real-time push, Redis for hot data, DynamoDB for historical persistence—supporting live push, hot lookups, and historical queries.
- **Low-Latency Push:** Optimized user–topic subscription management, reducing MQTT end-to-end push latency to 20ms.

### Rule Engine

@Tiger Brokers　Flink, Spring Boot, Kafka, Redis, MySQL, REST API  
**2024.1 — 2025.3**

**Summary:** Built a Flink-based rule engine platform that eliminates the need for releases on rule changes, covering risk control, onboarding, KYC, and other business scenarios.

- **Rule Configuration Center:** Templated and parameterized SQL management with online editing and hot reload, improving rule change efficiency by 80%.
- **Job Lifecycle Management:** Dynamic job submission and state management with savepoint restart and failure recovery.
- **Multi-Source Adapter Framework:** Adapter pattern unifying Kafka, MySQL, WebSocket, and other sources/sinks.
- **Automated Operations:** Periodically monitored rule changes and triggered incremental updates, shortening job rollout from 1 day to 30 minutes.

## Skills

**Languages & Frameworks:** Proficient in Java; familiar with Python and SQL; experienced with Spring Boot, MyBatis, and other backend frameworks.

**Middleware & Storage:** Deep experience with Flink real-time compute, Kafka messaging, Redis caching, MySQL, DynamoDB, and Thrift RPC.

**Real-Time Systems:** Experienced designing distributed systems for 10k+ concurrency with sub-second latency; familiar with multi-tier caching and rate-limiting architectures.

**Architecture & Operations:** Familiar with microservice architecture, DDD domain modeling, and state machine design; experienced with Docker, Kubernetes, Prometheus, and Grafana.
