---
tags: [study, insights]
categories: [architecture/distributed-systems]
description: "PR은 변경 조각 파일만 남기고 머지 뒤 봇이 버전을 계산한다. 릴리스 목록이 같은 브랜치에 있을 때 커밋 두 개를 한 번에 push하고 실패 상태를 구분하는 방법을 다룬다."
---

# PR 은 변경 조각만 남기고, 버전과 릴리스는 머지 뒤 봇이 정한다

한 저장소에서 여러 사람이 동시에 PR 을 올리고, 머지할 때마다 버전을 올려 릴리스한다고 하자.
API 계약(OpenAPI) 저장소, 공용 라이브러리, 사내 플러그인 저장소가 흔히 이렇다.

이 글은 그런 저장소에서 쓴 발행 구조를 정리한다. 한 줄로 줄이면 이렇다.

> PR 은 "무엇이 바뀌었고 버전을 얼마나 올릴지" 를 작은 파일 하나로만 남긴다.
> 버전 번호, CHANGELOG, 릴리스는 main 에 머지된 뒤 봇이 한꺼번에 계산해서 쓴다.

글의 뒷부분은 릴리스 목록 파일이 같은 브랜치에 있을 때 생기는 문제를 다룬다. 커밋 두 개를 한 번의 push 로 올리는 방법과, push 가 실패했을 때 상태를 구분하는 방법이다.

## 한눈에 보는 흐름

```mermaid
---
config:
  look: handDrawn
---
flowchart LR
    P1[PR 1<br/>코드와 조각 1]:::pr --> M[(main<br/>조각이 쌓인다)]:::git
    P2[PR 2<br/>코드와 조각 2]:::pr --> M
    M --> B[발행 봇<br/>머지 순서대로 계산]:::bot
    B --> R[버전, CHANGELOG,<br/>릴리스 목록 갱신<br/>조각 삭제]:::out
    R -->|push 한 번| M

    classDef pr fill:#f3f4f6,stroke:#4b5563
    classDef git fill:#dbeafe,stroke:#1d4ed8
    classDef bot fill:#fef9c3,stroke:#a16207
    classDef out fill:#dcfce7,stroke:#15803d
```

## PR 이 버전을 직접 올리면 생기는 일

지금 버전이 1.2.0 이고, 두 사람이 동시에 기능 PR 을 올렸다.

| | PR 1 | PR 2 |
| --- | --- | --- |
| 버전 파일 | 1.2.0 을 1.3.0 으로 | 1.2.0 을 1.3.0 으로 |
| CHANGELOG 맨 위 | `## 1.3.0` 아래에 기능 A | `## 1.3.0` 아래에 기능 B |

PR 1 이 먼저 머지되면 PR 2 는 같은 줄을 고쳐서 충돌이 난다. 충돌을 풀 때 PR 2 는 1.4.0 으로 다시 올려야 한다.
충돌이 나지 않는 형식이면 더 나쁘다. 두 PR 이 모두 1.3.0 이라고 적은 채 머지되어, 버전 하나에 서로 다른 내용 두 벌이 생긴다.

원인은 **버전 번호가 머지 순서에 따라 정해지는 값인데, PR 을 쓰는 시점에 그 값을 미리 적게 했다**는 데 있다. PR 을 쓸 때는 앞에 무엇이 머지될지 모른다.

## 변경 조각: PR 이 남기는 것

그래서 PR 에서는 버전 번호 대신 "얼마나 올릴지" 만 적는다. PR 마다 새 파일 하나를 추가한다.

```json
{
  "entries": [
    {
      "target": "api-contract",
      "bump": "minor",
      "notes": ["주문 조회 응답에 배송 예정일을 추가한다. 화면이 배송 예정일을 따로 조회하지 않아도 된다."]
    }
  ]
}
```

- 파일 이름은 UUID 로 짓는다. PR 마다 파일이 달라 서로 충돌하지 않는다.
- `bump` 는 major, minor, patch 가운데 하나다. 번호는 적지 않는다.
- CI 는 두 가지를 막는다. 조각이 빠진 PR, 그리고 버전 파일이나 CHANGELOG 를 직접 고친 PR 이다.

Java 로 빗대면 PR 은 이벤트를 발행하고, 상태(버전)는 그 이벤트를 순서대로 처리하는 쪽 하나만 바꾸는 구조다.

## 머지 뒤 봇이 하는 일

main 에 머지가 일어날 때마다 발행 봇(CI 워크플로)이 돈다.

1. main 에 남아 있는 조각을 **머지 순서대로** 읽는다.
2. PR 마다 버전을 계산한다. 위 예에서 PR 1 은 1.3.0, PR 2 는 1.4.0 이 된다.
3. 버전 파일과 CHANGELOG 를 쓰고, 읽은 조각 파일을 지운다.
4. 이 모두를 커밋 하나로 만들어 main 에 push 한다.

3번에서 **결과와 조각 삭제가 같은 커밋에 들어가는 것**이 중요하다.
"버전은 올랐는데 조각이 남은 상태" 가 없으므로, 봇이 실패해서 다시 돌거나 두 번 돌아도 같은 변경이 두 번 반영되지 않는다.
실패하면 조각이 main 에 그대로 남아 있으니, 원인을 고치고 다시 돌리면 그 사이 머지된 PR 까지 함께 발행된다.

## 버전 목록이 같은 브랜치에 있을 때

여기까지면 일반적인 구조다. 우리 저장소에는 조건이 하나 더 있었다.
설치 도구가 main 에 있는 **릴리스 목록 파일**을 읽고, 버전마다 적힌 커밋을 받아 설치한다.

```json
"releases": [
  { "version": "0.127.0", "commit": "b3eeb9c7..." },
  { "version": "0.126.0", "commit": "85f1045e..." }
]
```

Maven 저장소의 버전 목록과 비슷한데, 버전마다 jar 대신 Git 커밋 하나가 붙어 있다고 보면 된다.
바뀐 파일 목록이 아니다. 파일 내용은 그대로 모두 커밋에 남는다.

### 왜 커밋이 두 개가 되나

릴리스 목록에 "0.127.0 은 커밋 ○○○" 를 적어야 한다. 그런데 커밋 번호(SHA)는 커밋 내용으로 계산된다.
목록 파일도 그 커밋 안에 있으니, 자기 번호를 적는 순간 내용이 바뀌어 번호가 또 바뀐다. 자기 자신을 가리키는 커밋은 만들 수 없다.

그래서 릴리스는 커밋 두 개가 된다.

| 커밋 | 내용 |
| --- | --- |
| A | 버전 파일, CHANGELOG, 조각 삭제 (앞 절의 발행 커밋) |
| B | 릴리스 목록에 `commit: A` 인 줄 하나 추가. 부모는 A |

플러그인 파일은 A 와 B 가 똑같다. 그러니 사실상 마지막 상태를 릴리스하는 것과 같다.

### A, B 를 따로 올리지 않고 한 번에 올린다

A 를 push 하고 이어서 B 를 push 하면, 그 사이에 main 은 버전은 0.127.0 인데 목록 맨 위는 0.126.0 인 상태가 된다.
그래서 봇은 A 와 B 를 임시 작업 트리에서 모두 만든 뒤, 마지막 커밋 B 만 push 한다.

```bash
git push origin "$B_SHA:refs/heads/main"
```

브랜치는 커밋 하나를 가리키는 포인터일 뿐이다. 이 push 는 main 포인터를 옛 커밋에서 B 로 한 번에 옮긴다. B 의 부모가 A 라서 A 도 함께 들어간다.

Java 의 안전한 공개(safe publication)와 같은 원리다.

```java
Release r = new Release();   // 커밋 A: 버전 올리기
r.addCatalogEntry(...);      // 커밋 B: 목록에 한 줄
latest = r;                  // volatile 참조를 다 만든 뒤 한 번만 바꾼다 = push 한 번
```

### 솔직한 이득

사용자 쪽 이득은 작다. A 와 B 를 따로 올려도 그 사이는 몇 초뿐이고, 그동안 사용자는 "아직 새 버전이 안 보인다" 정도만 겪는다.

실제 이득은 **실패한 뒤 main 의 상태가 둘뿐**이라는 점이다.

| 방식 | 실패한 뒤 main 의 상태 | 다시 돌릴 때 |
| --- | --- | --- |
| 따로 올리기 | 안 올라감, A 만 올라감, 다 올라감 | "A 는 올라갔고 목록만 빠졌다" 를 따로 알아내 처리해야 한다 |
| 한 번에 올리기 | 안 올라감, 다 올라감 | 남은 조각으로 처음부터 다시 계산하면 끝난다 |

### 워크플로를 둘로 나누면 두 번째 워크플로가 실행되지 않는다

"A 를 올리면 main 의 push 를 받는 다른 워크플로가 B 를 만든다" 도 떠올리기 쉬운 설계다.
GitHub Actions 에는 이 설계가 맞지 않는다. [`GITHUB_TOKEN` 문서](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)의 규칙 때문이다.

> When you use the repository's `GITHUB_TOKEN` to perform tasks, events triggered by the `GITHUB_TOKEN`, with the exception of `workflow_dispatch` and `repository_dispatch`, will not create a new workflow run.

워크플로 토큰으로 push 한 A 는 다른 워크플로를 깨우지 않는다. 그래서 main 에는 A 만 남는다.
워크플로가 자기 자신을 끝없이 다시 부르는 것을 막으려는 규칙이다. GitHub App 토큰이나 개인 토큰을 쓰면 피할 수 있지만, 그래도 A 만 있는 중간 상태는 생긴다.

## push 가 실패했을 때

`--force` 없는 push 는 fast-forward 만 받는다. [git-push 문서](https://git-scm.com/docs/git-push)(Git 2.55.0)는 이렇게 정의한다.

> When an update changes a branch (or more in general, a ref) that used to point at commit A to point at another commit B, it is called a fast-forward update if and only if B is a descendant of A.

B 는 봇이 읽은 main(이하 base) 위에 쌓은 커밋이다. 그래서 push 는 "원격 main 이 아직 base 일 때만 B 로 바꾼다" 는 뜻이 된다.
Java 의 `AtomicReference.compareAndSet(base, B)` 와 같다. 그 사이에 누가 PR 을 머지했다면 거절된다.

```java
for (int attempt = 1; attempt <= 3; attempt++) {
    Commit base = main.get();
    Commit head = buildRelease(base);          // A, B 를 새로 만든다
    if (main.compareAndSet(base, head)) {
        return;                                // 발행 완료
    }
    // 누가 먼저 바꿨다. 만든 A, B 는 버리고 최신 main 에서 다시 만든다
}
throw new IllegalStateException("main 이 계속 바뀌어 발행하지 못했다");
```

다만 실제 push 는 메모리 연산이 아니라 네트워크 요청이다. 실패로 끝나도 원인은 셋 중 하나라서, 오류 메시지를 해석하지 않고 **원격을 다시 읽어 상태로 구분한다.**

```mermaid
---
config:
  look: handDrawn
---
flowchart TD
    R[push 가 실패로 끝났다]:::fail --> F[원격 main 을 다시 읽는다]:::git
    F --> Q1{base 그대로인가}:::check
    Q1 -->|그대로| E1[아무도 안 바꿨는데 거절됐다<br/>권한이나 보호 규칙 문제로 보고 실패로 끝낸다]:::fail
    Q1 -->|바뀌었다| Q2{내 B 가 들어 있는가}:::check
    Q2 -->|들어 있다| OK[실제로는 반영됐다<br/>응답만 잃었다. 성공으로 본다]:::ok
    Q2 -->|없다| RE[다른 PR 이 먼저 머지됐다<br/>최신 main 에서 다시 만든다]:::local

    classDef git fill:#dbeafe,stroke:#1d4ed8
    classDef local fill:#f3f4f6,stroke:#4b5563
    classDef check fill:#fef9c3,stroke:#a16207
    classDef fail fill:#fee2e2,stroke:#b91c1c
    classDef ok fill:#dcfce7,stroke:#15803d
```

두 번째 갈래를 빼먹으면, 네트워크가 끊겨 응답만 못 받은 경우에 한 번 더 발행해 같은 버전 절이 두 번 생긴다. "내 B 가 들어 있는가" 는 이렇게 확인한다.

```bash
git merge-base --is-ancestor "$B_SHA" "$NOW_SHA"   # 종료 코드 0 이면 들어 있다
```

## 다른 저장소에 가져갈 때

이 구조는 세 층으로 나뉘고, 층마다 필요한 조건이 다르다.

| 층 | 언제 필요한가 |
| --- | --- |
| PR 마다 변경 조각 | 여러 PR 이 같은 버전과 CHANGELOG 를 고쳐 충돌할 때. 거의 모든 저장소 |
| 머지 뒤 봇이 버전과 이력 계산 | 버전을 사람이 정하다 틀리거나, 머지 순서에 따라 번호가 바뀔 때 |
| 커밋 두 개를 한 번에 push | 릴리스 목록 파일이 같은 브랜치 안에서 커밋을 가리킬 때만 |

OpenAPI 계약 저장소라면 앞의 두 층이 핵심이다. 계약 파일 두 버전을 비교해 깨지는 변경(필드 삭제, 타입 변경)을 찾고 `bump` 를 major 로 강제하는 검사를 붙이면 더 좋다.
계약 릴리스는 보통 Git 태그나 패키지 저장소(npm, Maven)로 나가므로, 세 번째 층은 필요 없다.

이미 같은 생각으로 만든 도구도 있다. 직접 만들기 전에 먼저 본다.

- changesets(JavaScript), towncrier(Python): PR 마다 조각 파일을 두는 방식이다.
- release-please: 커밋 메시지로 버전을 계산하고, 바로 push 하지 않고 "릴리스 PR" 을 열어 사람이 머지하게 한다.

## 한계와 주의

- **main 에 직접 push 해야 한다.** 브랜치 보호를 걸면 규칙을 건너뛸 수 있는 봇 토큰이 필요하다. 토큰이 없으면 발행을 실패로 남겼다. 조용히 다른 경로로 새지 않게 하려는 것이다.
- **발행 검사는 push 전에 끝낸다.** push 뒤에 검사가 실패하면 이미 공개된 것을 되돌려야 하고, 사용자는 잘못된 상태를 한 번 본다.
- **발행 봇은 한 번에 하나만 돈다.** fast-forward 검사가 경합은 막지만, 두 실행이 서로 밀어내며 재시도를 다 쓰는 일은 막지 못한다. GitHub Actions 의 `concurrency` 그룹으로 하나씩 돌게 했다.
- **CI 를 통과하지 못한 조각이 머지되면 그 조각 때문에 발행이 실패한다.** 이미 머지된 조각은 PR 로 고칠 수 없어서, 수동 실행에 "이 조각은 건너뛴다" 입력을 두었다.

## 검증한 방법

원격 저장소를 로컬 bare 저장소로 두고, push 직전에 끼어드는 콜백과 서버 훅(`pre-receive`)으로 경합과 거절을 재현해 테스트했다.

| 시나리오 | 기대 결과 |
| --- | --- |
| push 직전에 다른 PR 이 main 에 머지된다 | 최신 main 에서 다시 계산하고, 두 변경이 각각 한 번씩만 반영된다 |
| 서버 훅이 push 를 거절한다 | 조각이 main 에 남고, 거절 이유가 오류에 나온다 |
| 릴리스 목록 생성이 실패한다 | 원격 main 이 실행 전과 같다 |
| 성공한 뒤 한 번 더 실행한다 | 새 커밋을 만들지 않는다 |

실제 운영에서도 발행 커밋과, 그 커밋을 부모로 둔 릴리스 목록 커밋이 짝으로 main 에 들어갔다.
