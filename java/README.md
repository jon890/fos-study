# Java

## 언어 기능

- [Java 람다의 변수 캡처: 변수가 아니라 값을 보관한다](./lambda-variable-capture.md) — `effectively final`, `this` 캡처와 메모리, JavaScript 클로저와의 차이

## JVM과 성능

- [JVM 튜닝 실전](./jvm-tuning.md) — 메모리 구조, GC, Virtual Threads, 프로파일링
- [Virtual Thread와 Project Loom](./virtual-thread.md) — 경량 스레드 개요

## 동시성

- [StampedLock vs ReentrantReadWriteLock](./concurrency/stamped-lock-vs-reentrant-readwrite-lock.md) — 읽기 폭주에도 쓰기가 밀리지 않는 락 비교, 낙관적 읽기와 실전 선택 기준
- [Java StampedLock](./stamped-lock.md) — 읽기 요청이 과도하게 몰려도 쓰기가 밀리지 않는 락
- [Java 동시성 락 정리: 커머스 메뉴/프로모션 정책 캐시 갱신 관점](./java-concurrency-locks-commerce-cache.md)

## 파일 시스템과 보안

- [Alpine 이미지의 Java 에서 링크 바꿔치기(TOCTOU)를 막지 못하는 이유](./alpine-securedirectorystream-toctou.md) — `SecureDirectoryStream` 과 musl 의 `openat64`

## 관찰성 / 로깅

- [로그에 traceId 남기기](./MDC.md) — MDC 부터 OpenTelemetry 까지
