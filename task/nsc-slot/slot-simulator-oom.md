---
tags: [tasks, insights]
description: "시뮬레이터가 분산 계산을 위해 당첨금을 모두 목록에 쌓아 OOM이 났다. 힙을 12GB로 늘린 임시 조치 뒤 Welford 온라인 알고리즘으로 바꾸고 오차를 비교했다."
---

# 시뮬레이터 OOM: Welford's Online Algorithm으로 전환

**진행 기간**: 2025.02

---

## 배경

시뮬레이터는 슬롯 게임의 RTP(Return To Player)와 변동성 지수를 검증하는 도구다. 1억 스핀을 돌려서 기댓값과 분산이 수학적으로 맞게 나오는지 확인한다.

변동성 지수(Volatility Index)를 구하려면 분산이 필요하다. 분산을 구하는 가장 직관적인 방법은 모든 스핀의 당첨금을 다 모아두고 나중에 한꺼번에 계산하는 것이다. 이게 문제의 시작이었다.

---

## 발견

여러 명이 동시에 시뮬레이터를 돌리면 OOM(OutOfMemoryError)이 발생했다. 확인해보니 JVM 힙 사이즈 설정이 빠져 있어서 기본값으로 실행되고 있었다. 구조적인 원인은 파악했지만, 당장의 해결책으로 힙을 12GB로 늘리는 임시방편을 먼저 적용했다.

```bash
export JAVA_OPTS="-Xmx12g -Xms12g"
```

이후 온라인 알고리즘이라는 방법을 찾게 되어 구조적인 원인을 근본적으로 해결했다.

---

## 원인 분석

코드를 보면 `AccumulateData` 클래스에 이런 필드가 있었다.

```java
// 변동성 지수 계산시 사용하던 변수
private final List<Long> winmoneyList;
```

시뮬레이션이 돌아가는 동안 스핀 한 번이 실행될 때마다 당첨금을 이 리스트에 쌓는다. 문제는 규모다.

원시 `long` 값만 연속 배열에 저장한다고 가정해도 1억 개면 약 800MB다. 실제 `List<Long>`은 참조와 박싱 객체를 함께 관리하므로 JVM 설정과 객체 배치에 따라 더 많은 힙을 쓴다. 동시 실행 수와 작업 스레드가 늘면 이 상태가 실행 단위마다 반복된다.

힙 12GB에서도 시뮬레이터의 다른 누적 데이터, Spring 컨텍스트와 GC 여유 공간이 함께 필요하다. 입력 수에 비례하는 목록을 여러 실행이 동시에 유지하면 OOM이 발생할 조건이 만들어진다.

시뮬레이터는 성능을 위해 멀티스레드로 스핀을 처리하고, 스레드마다 각자의 `AccumulateData`를 들고 있다가 나중에 합산한다. 합산할 때도 리스트 두 개를 이어 붙이므로(`concatList`) 순간적으로 메모리 사용량이 더 튀어오른다.

결론: **힙 사이즈 미설정은 트리거였고, 근본 원인은 분산 계산을 위해 모든 당첨금을 메모리에 올려놓는 구조**였다.

---

## 해결: 온라인 분산 계산으로 전환

분산 계산은 모든 결과를 보관하지 않아도 된다.
Welford's Online Algorithm은 입력마다 `count`, `mean`, `m2`를 갱신하므로 입력 수와 관계없이 작은 상태만 유지한다.

순차 갱신식과 스레드별 계산 결과의 병합식은 [Welford's Online Algorithm](../../algorithm/welford-online-algorithm.md)에 따로 정리했다.

실제 코드에는 `WelfordOnlineCalculator`를 추가했다.
각 스레드는 계산기 하나만 유지하고, 작업이 끝나면 계산기의 상태를 합산한다.
기존처럼 1억 개짜리 목록을 이어 붙이는 과정이 사라졌다.

---

## 적용

`AccumulateData.init()`을 `@Deprecated` 처리하고, 새로운 팩토리 메서드 `initWithWelfordOnlineCalculator()`를 추가했다.

```java
// 기존 방식: 더 이상 사용하지 않는다
@Deprecated
public static AccumulateData init() { ... }

// 새 방식
public static AccumulateData initWithWelfordOnlineCalculator() {
    final AccumulateData accumulateData = new AccumulateData(..., null); // winmoneyList는 null
    accumulateData.welfordOnlineCalculator = WelfordOnlineCalculator.init();
    return accumulateData;
}
```

슬롯 5종(21, 29, 31, 32, 33)의 시뮬레이터를 새 방식으로 전환했다.

---

## 결과

스핀마다 리스트에 당첨금을 쌓던 방식이 사라졌다. 1억 스핀을 처리해도 계산 상태는 스칼라 값 3개로 유지된다. 여러 사용자가 동시에 시뮬레이션을 실행해도 `winmoneyList` 때문에 메모리가 입력 수에 비례해 증가하지 않는다.

한 가지 검토한 부분이 있었다. Welford's Online Algorithm은 부동소수점 연산을 누적하기 때문에, 전체 데이터를 모아 한꺼번에 계산하는 방식과 결과가 완전히 일치하지 않는다. 두 방식의 결과를 실제로 비교해 오차를 확인했고, 변동성 지수 계산의 특성상 무시할 수 있는 범위였다. 메모리 안정성을 얻는 편이 훨씬 중요했다.

---

## 배운 것

**분산을 구하기 위해 모든 데이터를 저장해야 한다는 선입관을 버리자.** Welford's Online Algorithm처럼 수학적으로 증명된 온라인 알고리즘을 활용하면 단일 패스로 평균과 분산을 동시에 구할 수 있다.

**힙 크기 조절은 임시방편이다.** 메모리가 부족해 보일 때 `-Xmx`를 늘리는 것은 원인을 가리는 것에 가깝다. 무엇이 메모리를 점유하고 있는지 파악하고 구조를 바꾸는 게 맞다.

**멀티스레드 환경에서 스레드별 상태 크기가 선형으로 증가하면 위험하다.** 스레드 하나의 부담이 작아 보여도 스레드 수 × 사용자 수로 곱해지면 이야기가 달라진다.

**정확도와 실용성 사이의 트레이드오프는 직접 측정해서 판단하자.** 알고리즘을 바꾸면 오차가 생긴다는 걸 알고 있었다. 어림짐작이 아니라 실제로 측정해보니 변동성 지수 용도로는 충분히 허용 가능한 범위였다. 수치로 판단했기 때문에 확신을 갖고 적용할 수 있었다.

---

## 사용 기술

- Java 17
- Welford's Online Algorithm
