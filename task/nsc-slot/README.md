---
title: 슬롯 게임 플랫폼
description: 슬롯 게임 구현과 구조 개선, 성능 문제 해결
---

# NSC 슬롯팀 업무 기록

**회사**: NHN | **팀**: NSC슬롯개발팀

슬롯 게임 플랫폼에서 진행한 주요 업무를 정리한 문서 모음. (2024.06 \~ 2025.11)

> 내부 운영 중인 슬롯 상품명은 공개하지 않고, 메커닉 조합으로 일반화해서 표기한다.

---

## 문서 목록

### 신규 구현

| 기간              | 업무                                                             | 문서                                                                     |
| ----------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 2024.06 \~ 2024.12 | Slot 21: 클러스터, 텀블링, 머지 슬롯                           | [Slot 21: 클러스터, 텀블링, 머지 슬롯 구현기](slot-21-cluster-tumbling-merge.md)   |
| 2024.07 \~ 2024.12 | Admin 슬롯 비교/복사: Alpha ↔ Real 환경 동기화                  | [Admin 슬롯 비교/복사 기능 개발](admin-slot-compare-copy.md)                 |
| 2024.10 \~ 2024.12 | Slot 33: 링크게임, 디스크 배수, 홀드&스핀                      | [Slot 33: 링크게임, 디스크 배수, 홀드&스핀 구현기](slot-33-linkgame-disk-multiplier.md) |
| 2024.12           | BuyFeature 티켓 & 시나리오 스핀: 플랫폼 공통 기능               | [BuyFeature 티켓 & 시나리오 스핀 구현](buyfeature-ticket-scenario-spin.md) |
| 2025.02 \~ 2025.08 | 신규 슬롯 5종: 라인/빙고/웨이(243) 메커닉, AI 에이전트 협업     | [신규 슬롯 게임 개발 (2025)](new-slot-games.md)                                   |
| 2025.07 \~ 2025.10 | 게임 결과 캐시: 백그라운드 생성, 게임별 분석기, 개수 조회 개선 | [게임 결과를 미리 만들어 두는 캐시의 설계와 적용](rcc-rtp-cache-control.md) |
| 2025.08           | 어드민 슬롯 에셋 비동기 일괄 동기화: 전략 패턴, 진행 추적       | [어드민 슬롯 에셋 비동기 일괄 동기화: 전략 패턴, 진행 추적](admin-asset-async-sync.md)                   |

### 아키텍처 개선

| 기간              | 업무                                                               | 문서                                                     |
| ----------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| 2024.06 \~ 2025.10 | 슬롯 테스트 공통 템플릿: 단위→통합 전환, AbstractSlotTest         | [슬롯 테스트 공통 템플릿 구축](slot-test-template.md)           |
| 2025.04 \~ 2025.11 | AI 개발 도구 도입: Cursor Rules 20종 이상, 에이전트 협업          | [AI 개발 도구 도입 및 Cursor Rules 구축](ai-tool-adoption.md)               |
| 2025.08 \~ 2025.10 | 시뮬레이터 공통 템플릿: ReactiveSimulator, 8종 전환               | [시뮬레이터 공통 템플릿 도입](simulator-template.md)           |
| 2025.09           | 전역 개인화 데이터: 베팅 인덱스 독립 구조 설계                    | [전역 개인화 데이터 (Global Personal Data) 구조 설계](global-personal-data.md)       |
| 2025.09 \~ 2025.10 | 슬롯 엔진 추상화: SlotTemplate, BaseSlotService, ExtraConfig 분리 | [슬롯 엔진 추상화 및 구조 개선](slot-engine-abstraction.md) |
| 2024.06 \~ 2025.11 | 슬롯 아키텍처 점진 정리: SpinOperationHandler 도입, static 해체 1년 여정 | [첫 슬롯을 만들며 시작된 1년의 아키텍처 정리: SpinOperationHandler와 static 해체, 그리고 남은 과제](slot-architecture-evolution.md) |
| 2025 하반기       | 슬롯 페이 조건 체크 Factory: 제네릭 체커, 런타임 타입 디스패치       | [슬롯 페이 조건 체크: Factory, 런타임 타입 해석](slot-payment-factory.md)       |
| 2025 하반기       | 슬롯 당첨 계산 Decorator 체인: 우선순위 기반 누적 변환                | [슬롯 당첨 계산: Decorator 체인, 우선순위 정렬](slot-win-decorator-chain.md) |

### 트러블슈팅

| 기간              | 업무                                                                     | 문서                                                             |
| ----------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 2025.01 \~ 2025.02 | 스핀 성능 최적화: AliasMethod O(1), SecureRandom → ThreadLocalRandom    | [슬롯 스핀 성능 최적화: Alias Method 적용](slot-spin-performance.md)             |
| 2025.02           | 시뮬레이터 OOM: List<Long> 제거, Welford's Online Algorithm 도입        | [시뮬레이터 OOM: Welford's Online Algorithm으로 전환](slot-simulator-oom.md)                   |
| 2025.09           | 시뮬레이터 잭팟 풀 ThreadLocal 버그: 공유 상태를 AtomicReference로 전환 | [시뮬레이터 잭팟 풀: ThreadLocal 격리 버그](slot-simulator-jackpot-pool.md) |

---

## 기간별 주요 업무

### 2024 하반기 (6월 \~ 12월): 합류 첫 해

- **Slot 21**(클러스터, 텀블링, 머지) 개발: 텀블링 중복 처리, 클러스터 머지 위치 결정, 와일드 스프레드 원본, 파생 분리
- **Admin 슬롯 비교/복사**: Alpha ↔ Real 환경 데이터 비교 및 복사 기능
- **Slot 33**(링크게임, 디스크 배수, 홀드&스핀) 개발: 고정/신규 심볼 공존 상태 관리, 이벤트 리스너 기반 위치 추적, 하드 캡 밸런싱
- **BuyFeature 티켓**: 티켓 기반 피처 구매, 시나리오 스핀 플랫폼 통합

### 2025 상반기 (1월 \~ 6월)

- **스핀 성능 최적화**: AliasMethod 적용, ThreadLocalRandom 전환
- **시뮬레이터 OOM 해결**: List<Long> winmoneyList → Welford's Online Algorithm
- **Slot 36**(라인, 코인 레벨링) 개발: 코인 레벨링 시스템, 시뮬레이터
- **Slot 38**(라인, AnyBar 심볼) 개발: 페이라인, AnyBar 심볼 우선순위
- **Slot 44**(라인, 프리스핀/리트리거) 개발: 프리스핀 진입 조건, 리트리거, AI 에이전트 협업
- **Slot 41**(빙고 메커니즘) 개발: 빙고 보드 상태 관리, AI 에이전트 협업
- **Cursor Rules 구축 시작**: 슬롯 도메인 컨텍스트 문서화

### 2025 하반기 (7월 \~ 11월)

- **Slot 47** 개발: 243 Way, Sync Reel과 AI 에이전트 협업
- **게임 결과 캐시 설계**: 백그라운드 생성, 게임별 분석기, 개수 조회와 인덱스 개선
- **시뮬레이터 공통 템플릿**: 8종 전환, 잭팟풀 스레드 버그 수정
- **전역 개인화 데이터**: 베팅 인덱스 독립 구조 설계, 마이그레이션
- **슬롯 엔진 추상화**: SlotTemplate, BaseSlotService, ExtraConfig 분리, BuyFeature 파싱 통합
- **테스트 공통 템플릿**: AbstractSlotTest, JUnit5 Extension, 치트 데이터 기반 확정적 테스트

---

## 기술 키워드

`Spring Boot 3.x` `Java 17` `MySQL` `Redis` `JPA` `Project Reactor`
`슬롯 게임 엔진` `RTP` `시뮬레이터` `StampedLock` `Cursor Rules` `AI 에이전트 협업`
