---
tags: [study]
description: "InnoDB B+Tree 인덱스의 구조와 좌측 접두사 규칙, 인덱스를 타지 못하는 쿼리 패턴, 슬로우 쿼리 진단 순서를 요약하고 상세 문서로 안내한다."
index: false
---

# MySQL / InnoDB 인덱스 허브

## 이 문서의 역할

MySQL/InnoDB 인덱스는 구조와 운영 진단을 함께 이해해야 한다. 이 문서는 각 축의 핵심을 정리하고, 세부 내용은 상세 문서로 연결한다.

- 저장 구조 · 버퍼 풀 · MVCC 같은 엔진 내부는 → [InnoDB 스토리지 엔진 아키텍처](./innodb-storage-architecture.md)
- 복합 인덱스 컬럼 순서, 커버링 설계 심화는 → [복합 인덱스 완전 정복](./composite-index.md)
- EXPLAIN / EXPLAIN ANALYZE로 실행 계획을 실제로 진단하는 법은 → [EXPLAIN 실행 계획 읽기](./explain-plan.md)

이 허브에서는 "개념 한 번, 링크 한 번" 원칙으로 같은 설명을 반복하지 않는다.

---

## InnoDB 인덱스의 핵심 사실

1. **모든 InnoDB 인덱스는 B+Tree다.** 리프에만 값이 있고 리프끼리 양방향 링크드 리스트로 연결되어 범위 검색에 유리하다. 노드 하나가 16KB 페이지에 다수 키를 담아 트리 높이가 3~4단계에 머문다.
2. **PK 자체가 테이블이다(클러스터드 인덱스).** PK 리프 노드에 실제 row가 통째로 저장된다. 별도의 테이블 파일과 인덱스 파일로 나뉜 구조가 아니다.
3. **세컨더리 인덱스 리프에는 PK 값이 들어있다.** 그래서 세컨더리 인덱스로 조회하면 기본적으로 두 번 탐색한다(세컨더리 → PK 트리). 이걸 북마크 룩업이라 부른다.
4. **커버링 인덱스가 되면 북마크 룩업이 사라진다.** SELECT에 필요한 모든 컬럼이 인덱스 안에 있으면 테이블 본문에 접근하지 않는다. EXPLAIN `Extra: Using index`로 확인.

> 페이지 구조, 버퍼 풀, 리두/언두 같은 엔진 내부 동작은 [innodb-storage-architecture.md](./innodb-storage-architecture.md)에서 다룬다.

---

## 인덱스 종류와 선택 기준

| 종류 | 정의 | 언제 쓰나 |
|---|---|---|
| **클러스터드 인덱스**(PK) | 리프에 실제 row. 테이블당 1개 | 모든 InnoDB 테이블에 필수. 단조 증가 + 불변 + 짧게 |
| **세컨더리 인덱스** | 리프에 (키, PK). 테이블당 N개 | WHERE/JOIN/ORDER BY에서 자주 쓰이는 컬럼 |
| **복합 인덱스** | 여러 컬럼을 한 키로 | 조건이 2개 이상인 쿼리. 좌측 접두사 규칙 준수 |
| **커버링 인덱스** | SELECT 전 컬럼이 인덱스에 존재 | 고빈도·컬럼 고정 조회. 쓰기 비용 트레이드오프 |
| **유니크 인덱스** | 값 중복 금지 | 비즈니스 유일성 보장. 옵티마이저에 `const`/`eq_ref` 힌트 |
| **FULLTEXT** | 역색인 기반 텍스트 검색 | `LIKE '%키워드%'` 대체. 본격 검색은 Elasticsearch 고려 |

### PK 선택의 3원칙

- **불변**: PK가 바뀌면 모든 세컨더리 인덱스 리프가 바뀐다.
- **짧게**: 세컨더리 인덱스 리프에 PK가 복제되므로 PK가 길면 모든 인덱스가 비대해진다.
- **단조 증가**: AUTO_INCREMENT 또는 UUIDv7/ULID. UUIDv4는 중간 삽입이 잦아 페이지 분할이 심하다.

---

## 복합 인덱스의 좌측 접두사 규칙

`INDEX idx (a, b, c)`의 리프는 **a → 같은 a 내 b → 같은 (a,b) 내 c** 순서로 정렬된다. 이 물리 구조가 좌측 접두사 규칙의 근거다.

| 쿼리 조건 | 사용 | 비고 |
|---|---|---|
| `a = ?` | a | 선두 컬럼 |
| `a = ? AND b = ?` | a, b | 좌측부터 연속 |
| `a = ? AND b = ? AND c = ?` | a, b, c | 모두 사용 |
| `b = ? AND c = ?` | 미사용 | 선두 컬럼 없음 |
| `a = ? AND c = ?` | a만 | b 건너뜀 → c는 인덱스 활용 X |
| `a = ? AND b > ? AND c = ?` | a, b까지 | 범위 이후 컬럼은 인덱스 활용 X |

### 컬럼 순서 4원칙 (요약)

1. 동등(`=`) 조건 컬럼을 앞에
2. 동등 조건이 여럿이면 그 중 선택도 높은 것을 앞에
3. 범위(`>`, `<`, `BETWEEN`) 컬럼을 뒤에
4. `ORDER BY` / `GROUP BY` 컬럼을 범위 뒤에 (filesort 회피)

> 선택도만 보고 순서를 정하는 건 흔한 오답이다. 쿼리 패턴이 우선. 근거, 실습, 실패 사례, EXPLAIN `key_len` 역산법 등은 [composite-index.md](./composite-index.md) 참고.

---

## EXPLAIN으로 인덱스 사용을 검증한다

인덱스를 "만들었다"로 끝내면 안 된다. **EXPLAIN으로 실제로 타는지** 확인하는 습관이 실력이다.

### 첫눈에 봐야 할 컬럼

| 컬럼 | 본다는 의미 |
|---|---|
| `type` | `const`/`eq_ref`/`ref`/`range` 좋음, `index` 나쁨, `ALL` 풀스캔 |
| `key` | 실제 선택된 인덱스 |
| `key_len` | 인덱스 바이트 수 → 몇 컬럼 사용했는지 역산 가능 |
| `rows × filtered/100` | 다음 단계로 넘어갈 예상 행 수 |
| `Extra` | `Using index`(커버링), `Using filesort`(정렬 인덱스 미사용), `Using index condition`(ICP) |

### 최소 진단 절차

1. `EXPLAIN` → `type`이 `ALL`/`index`인지, `key`가 기대한 인덱스인지, `key_len`이 기대한 컬럼 수만큼인지 확인
2. `Extra`에 `Using filesort` / `Using temporary`가 있으면 설계 재검토
3. 예측과 실제가 다르면 `EXPLAIN ANALYZE`와 `ANALYZE TABLE`로 통계 갱신
4. 수정 후 **다시 EXPLAIN**으로 실제로 바뀌었는지 검증

> `key_len` 역산 공식, `EXPLAIN ANALYZE` 트리 읽기, JPA N+1 vs JOIN FETCH EXPLAIN 비교, Aurora Reader 라우팅 영향은 [explain-plan.md](./explain-plan.md) 참고.

---

## 인덱스를 사용하지 못하는 대표 패턴

실무 슬로우 쿼리의 상당수가 여기에 해당한다. 각 사례의 상세 재현과 EXPLAIN 검증은 [EXPLAIN 실행 계획 읽기](./explain-plan.md)에서 다룬다.

1. **컬럼에 함수/연산** — `WHERE YEAR(created_at) = 2025` → 범위 조건으로 변환하거나 함수형 인덱스
2. **암묵적 타입 변환** — `WHERE user_id = '42'`, VARCHAR 컬럼을 숫자와 비교 → 파라미터 타입을 컬럼 타입과 일치
3. **LIKE 선두 와일드카드** — `LIKE '%kim'` → FULLTEXT / 외부 검색 엔진 / `REVERSE` 함수형 인덱스
4. **OR 조건** — `WHERE a = ? OR b = ?` → `UNION ALL`로 분해
5. **낮은 카디널리티와 넓은 매칭** — `WHERE status = 'ACTIVE'`가 80% → 단독 인덱스 지양, 복합 인덱스 뒷부분에 포함
6. **좌측 접두사 규칙 위반** — `(a,b,c)`에 `WHERE b = ?` → 새 인덱스 or 컬럼 순서 재설계
7. **범위 조건 이후 컬럼** — `(a,b,c)`에 `a = ? AND b > ? AND c = ?` → 동등 컬럼을 앞으로 (`(a,c,b)`)
8. **ORDER BY 미스매치** — `Using filesort` → 정렬 컬럼을 인덱스 뒷부분에 포함, 필요하면 내림차순 인덱스
9. **옵티마이저 풀스캔 선택** — 통계 낡음, 매칭 비율 과다, 테이블 작음 → `ANALYZE TABLE` 우선, `FORCE INDEX`는 최후
10. **`!=`, `NOT IN`, `<>`** — 범위 표현 곤란 → 가능하면 긍정 조건(`IN (...)`) 으로 재작성
11. **NULL 비교 실수** — `column = NULL`은 틀린 문법. `IS NULL`은 인덱스 탈 수 있으나 선택도 극단 시 풀스캔
12. **SELECT \***  — 커버링 인덱스 불가, 버퍼 풀 낭비 → 필요 컬럼만 명시

---

## 슬로우 쿼리 진단 순서

> "인덱스 걸었는데도 느립니다, 어떻게 보세요?"에 바로 쓸 수 있는 흐름.

1. 슬로우 쿼리 로그 / APM에서 대상 쿼리 식별
2. `EXPLAIN`: `type`, `key`, `key_len`, `Extra` 확인
3. `EXPLAIN ANALYZE`로 예측 vs 실제 비교 → 차이 크면 `ANALYZE TABLE`
4. 5장 안티패턴 중 어디에 해당하는지 분류
5. 조치 순서 — **쿼리 재작성 → 인덱스 추가 → 인덱스 재설계** (가벼운 것부터)
6. 수정 후 **다시 EXPLAIN**으로 실제 변화 검증
7. 운영 반영 시 온라인 DDL 가능 여부 확인 (`ALGORITHM=INPLACE, LOCK=NONE`), Aurora Reader 지연 모니터링
8. 반영 후 슬로우 쿼리 로그 / p99 재측정

---

## 운영 관점에서 반드시 아는 포인트

- **페이지 분할/단편화**: 랜덤 PK, 중간 UPDATE가 많으면 페이지 분할이 잦아진다. 범위 스캔 시 순차 I/O가 랜덤 I/O에 가까워진다. `OPTIMIZE TABLE` 가능하지만 락/복제 지연 주의.
- **인덱스는 공짜가 아니다**: INSERT/UPDATE/DELETE마다 모든 인덱스를 갱신한다. 버퍼 풀도 점유한다. "일단 만들어두자"가 아니라 **쿼리 패턴 근거로 최소한만**.
- **통계 갱신**: 대량 적재/삭제 후 `ANALYZE TABLE`을 의식적으로 호출한다. 통계가 낡으면 옵티마이저가 잘못된 플랜을 고른다.
- **온라인 DDL**: 대형 테이블 인덱스 생성은 수십 분~수 시간. `ALGORITHM=INPLACE, LOCK=NONE` 확인, 필요 시 pt-online-schema-change / gh-ost.

> 버퍼 풀 크기, 더티 페이지 플러시, 체크포인트 에이지, 리두 로그 연관 동작은 [innodb-storage-architecture.md](./innodb-storage-architecture.md)에서 다룬다.

---

## 체크리스트

- [ ] EXPLAIN `type`이 `ALL`/`index`가 아닌가
- [ ] `key`가 의도한 인덱스인가
- [ ] `key_len`이 기대한 컬럼 수만큼인가
- [ ] `Extra`에 `Using filesort` / `Using temporary`가 없는가 (있다면 그래야만 하는 이유가 있는가)
- [ ] 인덱스 컬럼에 함수/연산이 없는가
- [ ] 파라미터 타입이 컬럼 타입과 일치하는가 (JPA 바인딩 포함)
- [ ] LIKE에 선두 와일드카드가 없는가
- [ ] OR을 UNION ALL로 쪼갤 수 있는가
- [ ] 복합 인덱스 좌측 접두사를 지키는가
- [ ] 범위 조건 뒤에 또 다른 동등 조건을 두지 않았는가
- [ ] ORDER BY 컬럼이 인덱스 뒷부분에 포함되는가
- [ ] `ANALYZE TABLE`로 통계가 최신인가
- [ ] 인덱스 개수가 쓰기 부하에 비례해 과하지 않은가
- [ ] 운영 반영 시 온라인 DDL 가능한가

---

## 관련 문서

- [InnoDB 스토리지 엔진 아키텍처: 저장 구조 · 버퍼 풀 · MVCC 허브](./innodb-storage-architecture.md)
- [복합 인덱스 완전 정복: 좌측 접두사 · 선택도 · 커버링 설계 심화](./composite-index.md)
- [EXPLAIN / EXPLAIN ANALYZE: 실행 계획 읽기와 실전 진단](./explain-plan.md)
- [InnoDB 트랜잭션과 잠금 (MVCC · Lock)](./transaction-lock.md)
- [Redo Log](./redo-log.md)
