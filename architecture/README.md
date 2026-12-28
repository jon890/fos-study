# Architecture

## 분산 시스템

- [분산 트랜잭션](./distributed-systems/distributed-transaction.md) — 2PC의 제약과 대안
- [분산 트랜잭션과 Outbox 패턴](./distributed-systems/distributed-transaction-outbox-pattern.md) — Outbox를 선택하는 이유
- [Outbox와 Inbox 패턴](./distributed-systems/outbox-inbox-pattern.md) — 발행 원자성과 멱등 수신
- [Event Sourcing과 CQRS](./distributed-systems/event-sourcing-cqrs.md) — 이벤트 기록과 읽기·쓰기 모델 분리
- [캐시 설계 전략](./distributed-systems/cache-strategies.md) — 캐시 읽기·쓰기 전략과 Stampede 대응
- [MSA 서비스 간 통신](./distributed-systems/msa-service-communication.md) — 동기 호출과 비동기 메시징 조합
- [Spring Batch와 Event-Driven](./distributed-systems/spring-batch-vs-event-driven.md) — 처리 모델 선택 기준
- [Resilience 패턴](./distributed-systems/resilience-patterns.md) — Timeout, Retry, Circuit Breaker와 Bulkhead

## 설계 패턴

- [Strategy Pattern](./patterns/strategy-pattern.md) — 런타임에 알고리즘을 교체하는 방법
- [템플릿 메서드 패턴](./patterns/template-method-pattern.md) — 처리 골격과 확장 지점 분리
- [Decorator와 Chain of Responsibility](./patterns/decorator-chain-of-responsibility.md) — 기능 조합과 처리 체인 비교
- [Hexagonal과 Clean Architecture](./patterns/hexagonal-clean-architecture-spring.md) — Spring 애플리케이션의 의존성 경계

## 시스템 전환

- [API 버저닝과 하위 호환성](./evolution/api-versioning-backward-compatibility.md) — 외부 컨슈머와의 계약을 유지하는 방법
- [코드 제거 작업의 grep 통과 조건과 문서 부패](./evolution/removal-work-grep-condition-docs-rot.md) — 제거 단계의 검증 범위를 작업 범위와 맞추고 문서 부패를 점검하는 방법

## 도메인 모델링

- [DDD와 도메인 모델링](./domain/ddd-domain-modeling.md) — Bounded Context, Aggregate와 도메인 이벤트
