# Java

Java 언어·JVM·생태계 학습 기록. 하위 폴더는 주제별 세부 정리.

## 하위 주제

- [Spring](./spring/README.md) — IoC, 트랜잭션, AOP, JPA, HTTP 클라이언트
- [Spring Batch](./spring-batch/README.md) — 배치 파이프라인, [AsyncItemProcessor](spring-batch/async-item-processor.md), StepScope
- [JDBC](./jdbc/README.md) — 커서, 배치 처리
- [Java Testing](./testing/README.md) — Mockito, JVM 테스트 환경, CI 테스트 안정화

## 언어 기능

- [Java 람다의 변수 캡처: 변수가 아니라 값을 보관한다](./lambda-variable-capture.md) — `effectively final`, `this` 캡처와 메모리, JavaScript 클로저와의 차이

## JVM과 성능

- [JVM 튜닝 실전](./jvm-tuning.md) — 메모리 구조, GC, Virtual Threads, 프로파일링
- [Virtual Thread와 Project Loom](./virtual-thread.md) — 경량 스레드 개요

## 동시성

- [Concurrency 폴더](./concurrency/README.md) — 락 비교, 동기화 전략 모음
- [Java StampedLock](./stamped-lock.md) — 읽기 요청이 과도하게 몰려도 쓰기가 밀리지 않는 락
- [Java 동시성 락 정리: 커머스 메뉴/프로모션 정책 캐시 갱신 관점](./java-concurrency-locks-commerce-cache.md)

## 파일 시스템과 보안

- [Alpine 이미지의 Java 에서 링크 바꿔치기(TOCTOU)를 막지 못하는 이유](./alpine-securedirectorystream-toctou.md) — `SecureDirectoryStream` 과 musl 의 `openat64`

## 관찰성 / 로깅

- [로그에 traceId 남기기](./MDC.md) — MDC 부터 OpenTelemetry 까지
