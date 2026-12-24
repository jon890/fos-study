---
tags: [Java, study]
description: Java 람다가 바깥 변수를 쓸 때 무엇이 보관되는지 javap 출력과 JLS 로 확인하고, effectively final 규칙과 this 참조로 생기는 메모리 유지, JavaScript 클로저와의 차이를 정리한다.
---

# Java 람다의 변수 캡처: 변수가 아니라 값을 보관한다

람다는 자신을 감싼 메서드의 지역 변수를 쓸 수 있다.
그런데 그 메서드가 끝난 뒤에 람다가 실행돼도 값이 그대로 나온다.

```java
IntSupplier fromLocal() {
    int localCount = 1;
    return () -> localCount;   // fromLocal() 이 끝난 뒤에 호출된다
}
```

메서드가 끝나면 지역 변수도 사라지는데, 람다는 `localCount`를 어디서 읽을까.

답은 **람다를 만드는 시점에 값을 복사해 람다 객체 안에 넣어 둔다**는 것이다.
메서드의 실행 환경 전체를 보관하지 않고, 람다 본문이 실제로 쓰는 값만 복사한다.
`effectively final` 규칙과, 람다 때문에 객체가 회수되지 않는 현상도 이 동작에서 나온다.

예제는 macOS 의 Temurin JDK 25.0.4 와 21.0.11 에서 컴파일하고 실행했다.
두 버전의 결과가 다른 곳은 본문에 따로 적었고, `javap` 출력은 JDK 25 의 것이다.
JavaScript 예제는 Node.js 24 에서 실행했다.

## 람다 객체에 보관되는 것

지역 변수, 인스턴스 필드, 정적 필드를 하나씩 읽는 람다를 만든다.
그다음 두 필드를 100으로 바꾸고 람다를 실행한다.
람다 객체가 어떤 필드를 가졌는지도 리플렉션으로 출력한다.

```java
import java.lang.reflect.Field;
import java.util.function.IntSupplier;

public class Capture {
    private static int staticCount = 1;
    private int fieldCount = 1;

    IntSupplier fromLocal() {
        int localCount = 1;
        return () -> localCount;
    }

    IntSupplier fromField() {
        return () -> fieldCount;
    }

    IntSupplier fromStatic() {
        return () -> staticCount;
    }

    public static void main(String[] args) throws Exception {
        Capture owner = new Capture();
        IntSupplier local = owner.fromLocal();
        IntSupplier field = owner.fromField();
        IntSupplier statics = owner.fromStatic();

        owner.fieldCount = 100;
        staticCount = 100;

        print("지역 변수", local);
        print("인스턴스 필드", field);
        print("정적 필드", statics);
    }

    static void print(String name, IntSupplier lambda) {
        System.out.println(name + ": 결과=" + lambda.getAsInt());
        Field[] fields = lambda.getClass().getDeclaredFields();
        if (fields.length == 0) {
            System.out.println("  보관한 필드 없음");
        }
        for (Field f : fields) {
            System.out.println("  보관한 필드 " + f.getType().getSimpleName() + " " + f.getName());
        }
    }
}
```

```text
지역 변수: 결과=1
  보관한 필드 int arg$1
인스턴스 필드: 결과=100
  보관한 필드 Capture arg$1
정적 필드: 결과=100
  보관한 필드 없음
```

| 람다가 읽는 변수 | 람다 객체에 보관되는 것 | 나중에 바뀐 값이 보이는가 |
| --- | --- | --- |
| 지역 변수, 메서드 파라미터 | 값의 복사본 | 바뀔 수 없다. 재할당하면 컴파일되지 않는다 |
| 인스턴스 필드 | `this` 참조의 복사본 | 보인다. 실행할 때 객체에서 필드를 읽는다 |
| 정적 필드 | 없음 | 보인다. 실행할 때 클래스에서 필드를 읽는다 |

`fieldCount`를 읽는 람다가 보관한 것은 `int`가 아니라 `Capture` 타입이다.
본문의 `fieldCount`는 `this.fieldCount`를 줄여 쓴 것이라, 람다에 필요한 바깥 값은 `this`다.
람다 본문의 `this`는 람다 객체가 아니라 바깥 객체를 가리킨다.
[JLS 15.27.2](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.27.2)는 람다 본문에서 이름과 `this`의 의미가 바깥 문맥과 같다고 정한다.

지역 변수가 참조 타입이면 복사되는 값도 참조다.
람다와 바깥 메서드가 힙의 같은 객체를 가리키므로, 객체 안의 상태가 바뀌면 람다에서도 보인다.

```mermaid
flowchart LR
    subgraph L["람다 객체"]
        A["지역 변수를 읽는 람다<br/>arg$1 = 1"]
        B["인스턴스 필드를 읽는 람다<br/>arg$1 = this"]
        C["정적 필드를 읽는 람다<br/>보관한 값 없음"]
    end
    O["Capture 객체<br/>fieldCount"]
    S["Capture 클래스<br/>staticCount"]
    B -->|"보관한 참조"| O
    C -.->|"실행할 때 읽음"| S
```

`arg$1`이라는 필드는 OpenJDK 의 구현이다.
JLS 는 람다 객체의 내부 구조를 정하지 않으므로, 이 필드에 의존하는 코드는 쓰지 않는다.

> [!TIP]
> **더 읽을 글**: [JVM 튜닝 실전](./jvm-tuning.md)의 "JVM 메모리 구조 복습" 절.
> 힙과 스레드 스택이 각각 무엇을 담는지 설명한다.

## effectively final 이어야 하는 이유

### 규칙

[JLS 15.27.2](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.27.2)는 람다에서 쓰는 바깥 지역 변수를 다음과 같이 제한한다.

> Any local variable, formal parameter, or exception parameter used but not declared in a lambda expression must either be `final` or effectively final (§4.12.4), as specified in §6.5.6.1.

effectively final 은 `final`을 붙이지 않았지만 붙여도 컴파일 오류가 나지 않는 변수다.
초깃값을 준 지역 변수라면 다시 대입하지 않고 `++`나 `--`도 쓰지 않아야 한다.
정확한 조건은 [JLS 4.12.4](https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html#jls-4.12.4)에 있다.

람다를 만든 **뒤에** 값을 바꿔도 규칙에 어긋난다.

```java
static IntSupplier reassignedLater() {
    int count = 1;
    IntSupplier supplier = () -> count;
    count = 100;
    return supplier;
}
```

```text
error: local variables referenced from a lambda expression must be final or effectively final
        IntSupplier supplier = () -> count;
                                     ^
```

### 근거

JLS 는 같은 절에서 이유를 설명한다.

> The restriction to effectively final variables prohibits access to dynamically-changing local variables, whose capture would likely introduce concurrency problems.

계속 바뀌는 지역 변수를 캡처하면 동시성 문제가 생기기 쉬우므로 막았다는 뜻이다.
[JLS 17.4.1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.4.1)은 지역 변수가 스레드 사이에 공유되지 않는다고 정한다.
람다는 다른 스레드로 넘길 수 있으므로, 람다가 지역 변수 자체를 공유한다면 이 전제가 깨진다.

람다를 설계한 문서인 [State of the Lambda](https://cr.openjdk.org/~briangoetz/lambda/lambda-state-final.html)의 7절은 이 선택을 한 문장으로 적는다.

> Lambda expressions close over *values*, not *variables*.

구현을 봐도 이 제한이 있어야 결과가 헷갈리지 않는다.
지역 변수는 메서드 호출마다 생기는 스택 프레임에 있고, 메서드가 끝나면 프레임이 [없어진다](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.6).
그래서 람다는 값을 복사해 가져간다.
위의 `reassignedLater()`가 컴파일된다면 원본은 100이고 복사본은 1이라, 이름은 하나인데 값이 둘이 된다.
변수가 바뀌지 않으면 복사본과 원본을 구분할 필요가 없다.

필드에는 이 제한이 없다.
복사하는 것이 필드 값이 아니라 `this`이고, 필드는 원래 여러 스레드가 함께 볼 수 있는 힙에 있기 때문이다.
따라서 람다에서 필드를 바꾸는 코드는 컴파일러가 막지 않으며, 동기화는 개발자가 맡는다.

## 컴파일 결과로 보는 캡처

`javap -c -p Capture`로 바이트코드를 본다.

### 람다를 만드는 코드

```text
java.util.function.IntSupplier fromLocal();
  Code:
     0: iconst_1
     1: istore_1
     2: iload_1
     3: invokedynamic #13,  0   // InvokeDynamic #0:getAsInt:(I)Ljava/util/function/IntSupplier;
     8: areturn

java.util.function.IntSupplier fromField();
  Code:
     0: aload_0
     1: invokedynamic #17,  0   // InvokeDynamic #1:getAsInt:(LCapture;)Ljava/util/function/IntSupplier;
     6: areturn

java.util.function.IntSupplier fromStatic();
  Code:
     0: invokedynamic #20,  0   // InvokeDynamic #2:getAsInt:()Ljava/util/function/IntSupplier;
     5: areturn
```

`invokedynamic` 바로 앞의 명령이 캡처할 값을 피연산자 스택에 올린다.

- `fromLocal()`은 `iload_1`로 `localCount`의 값을 올린다. 그래서 시그니처가 `(I)`다.
- `fromField()`는 `aload_0`으로 `this`를 올린다. 시그니처는 `(LCapture;)`다.
- `fromStatic()`은 아무것도 올리지 않는다. 시그니처는 `()`다.

시그니처의 괄호 안이 캡처하는 값의 타입이고, 반환 타입이 람다의 타입이다.
이 명령은 "이 값들을 받아 `IntSupplier` 객체를 돌려주는 팩토리 호출"로 읽으면 된다.
팩토리는 [`LambdaMetafactory`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html)가 처음 실행될 때 연결한다.
`javap -v`로 출력한 부트스트랩 메서드 항목에서도 이 클래스 이름을 볼 수 있다.

### 람다 본문이 옮겨진 메서드

`javac`는 람다 본문을 같은 클래스의 합성 메서드로 옮긴다.

```text
private static int lambda$fromStatic$0();
  Code:
     0: getstatic     #33       // Field staticCount:I
     3: ireturn

private int lambda$fromField$0();
  Code:
     0: aload_0
     1: getfield      #7        // Field fieldCount:I
     4: ireturn

private static int lambda$fromLocal$0(int);
  Code:
     0: iload_0
     1: ireturn
```

`IntSupplier.getAsInt()`에는 파라미터가 없는데 `lambda$fromLocal$0`에는 `int` 파라미터가 있다.
이것이 캡처한 값을 받는 추가 인자다.
람다를 실행하면 람다 객체가 보관하던 값을 이 인자로 넘긴다.

`this`를 쓰지 않는 두 메서드는 `static`이고, 필드를 읽는 `lambda$fromField$0`만 인스턴스 메서드다.
인스턴스 메서드 안에 쓴 람다라도 `this`가 필요 없으면 바깥 객체를 보관하지 않는다.

합성 메서드 이름 끝의 번호는 컴파일러 버전에 따라 다르다.
JDK 21 에서는 `lambda$fromField$1`, `lambda$fromStatic$2`처럼 클래스 전체에서 번호가 이어졌다.
스택 트레이스에 나온 이 이름을 로그 검색이나 알림 조건에 쓰면 JDK 를 올릴 때 맞지 않을 수 있다.

### 익명 클래스와의 차이

같은 코드를 익명 클래스로 쓰면 컴파일할 때 `Anonymous$1.class`, `Anonymous$2.class` 파일이 생긴다.

```java
public class Anonymous {
    private int fieldCount = 1;

    IntSupplier fromLocal() {
        int localCount = 1;
        return new IntSupplier() {
            @Override
            public int getAsInt() {
                return localCount;
            }
        };
    }

    IntSupplier fromField() {
        return new IntSupplier() {
            @Override
            public int getAsInt() {
                return fieldCount;
            }
        };
    }
}
```

다음은 `javap -c -p` 출력에서 생성자를 뺀 것이다.

```text
class Anonymous$1 implements java.util.function.IntSupplier {
  final int val$localCount;

  public int getAsInt();
    Code:
       0: aload_0
       1: getfield      #1      // Field val$localCount:I
       4: ireturn
}

class Anonymous$2 implements java.util.function.IntSupplier {
  final Anonymous this$0;

  public int getAsInt();
    Code:
       0: aload_0
       1: getfield      #7      // Field this$0:LAnonymous;
       4: getfield      #19     // Field Anonymous.fieldCount:I
       7: ireturn
}
```

지역 변수는 `val$localCount`에, 바깥 객체는 `this$0`에 들어간다.
값을 복사한다는 점은 람다와 같고, effectively final 규칙도 똑같이 적용된다([JLS 8.1.3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.1.3)).

| 비교 | 람다 | 익명 클래스 |
| --- | --- | --- |
| 구현 클래스 | 실행 중에 `LambdaMetafactory`를 거쳐 만든다 | 컴파일할 때 `.class` 파일로 만든다 |
| 본문의 위치 | 바깥 클래스의 합성 메서드 | 익명 클래스의 메서드 |
| 본문의 `this` | 바깥 객체 | 익명 클래스의 객체 |
| 바깥 객체를 쓰지 않을 때 | 보관하지 않는다 | 컴파일 대상 버전에 따라 다르다 |

마지막 줄은 [JDK-8271623](https://bugs.openjdk.org/browse/JDK-8271623)으로 바뀐 동작이다.
JDK 21 과 25 의 `javac`에서 `--release` 값을 바꿔 확인하니, 17 로 컴파일하면 쓰지도 않는 `this$0` 필드가 `Anonymous$1`에 생겼고 18 이상에서는 생기지 않았다.
최신 JDK 로 빌드해도 `--release 17`이면 익명 클래스가 바깥 객체를 계속 참조한다.

## 실무에서 만나는 결과

### this 캡처로 회수되지 않는 객체

필드 하나만 읽는 람다도 바깥 객체 전체를 참조한다.
람다가 오래 살면 바깥 객체도 함께 남는다.

```java
static class Report {
    private final byte[] body = new byte[50 * 1024 * 1024];
    private int id = 7;

    IntSupplier readsField() {
        return () -> id;           // this 를 보관한다
    }

    IntSupplier copiesToLocal() {
        int id = this.id;
        return () -> id;           // int 값만 보관한다
    }
}
```

각 람다만 남기고 `Report` 참조를 끊은 뒤, `System.gc()`를 호출하고 `WeakReference`로 `Report`가 남았는지 확인했다.

```text
필드를 읽는 람다: Report 가 남아 있는가 = true
지역 변수로 옮긴 람다: Report 가 남아 있는가 = false
```

`id` 하나를 쓰려던 람다가 50MB 배열까지 붙잡고 있다.
이벤트 리스너, 정적 컬렉션에 등록한 콜백, 캐시에 넣은 `Supplier`처럼 람다가 바깥 객체보다 오래 사는 곳에서 문제가 된다.
이런 곳에서는 필요한 값만 지역 변수로 옮긴 뒤 캡처한다.
인스턴스 메서드를 호출하거나 `this::method`로 넘겨도 `this`를 보관하는 것은 같다.

람다가 요청 처리 중에만 쓰이고 버려진다면 신경 쓸 필요가 없다.
또 지역 변수로 옮기면 그 시점의 값으로 고정되므로, 최신 필드 값을 읽어야 하는 람다에는 맞지 않는다.

### 반복문 변수

일반 `for`의 `i`는 `i++`로 바뀌므로 캡처할 수 없다.
향상된 `for`의 변수는 반복마다 새로 선언한 변수로 취급되어 캡처할 수 있다.

```java
List<IntSupplier> suppliers = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    int current = i;                   // () -> i 는 컴파일 오류
    suppliers.add(() -> current);
}
for (int value : new int[] {10, 20, 30}) {
    suppliers.add(() -> value);
}
suppliers.forEach(s -> System.out.print(s.getAsInt() + " "));
```

```text
0 1 2 10 20 30
```

`current`도 반복마다 새로 생기는 변수라, 람다마다 다른 값을 복사해 간다.

### 배열과 AtomicInteger 로 우회한 카운터

지역 변수를 람다에서 바꾸려고 크기가 1인 배열을 쓰는 경우가 있다.
배열 변수는 재할당하지 않으므로 컴파일된다.
람다가 배열의 참조를 복사하고, 그 참조로 힙에 있는 값을 바꾸기 때문이다.

컴파일러의 검사를 피했을 뿐, JLS 가 막으려던 동시성 문제는 그대로 남는다.
병렬 스트림에서 100만 번을 세어 본다.

```java
int n = 1_000_000;

int[] arrayCount = {0};
IntStream.range(0, n).parallel().forEach(i -> arrayCount[0]++);

AtomicInteger atomicCount = new AtomicInteger();
IntStream.range(0, n).parallel().forEach(i -> atomicCount.incrementAndGet());

int reduced = IntStream.range(0, n).parallel().map(i -> 1).sum();
```

세 번 실행한 결과다.

```text
int[]         = 174802
AtomicInteger = 1000000
sum()         = 1000000

int[]         = 197813
AtomicInteger = 1000000
sum()         = 1000000

int[]         = 174268
AtomicInteger = 1000000
sum()         = 1000000
```

`arrayCount[0]++`은 읽기, 더하기, 쓰기의 세 단계다.
여러 스레드가 같은 값을 읽고 각자 1을 더해 쓰면 증가분이 사라진다.
잃어버린 개수는 실행할 때마다 다르고 예외도 나지 않아, 결과만 보고는 알아채기 어렵다.

- **합계나 개수를 구할 때**: `sum()`, `count()`, `reduce()`, `collect()`를 쓴다. 스레드가 공유하는 변수가 없다.
- **여러 스레드가 정말 같은 값을 바꿔야 할 때**: `AtomicInteger`를 쓴다. 다만 `if (count.get() < 10) count.incrementAndGet();`처럼 호출을 둘로 나누면 그 사이에 다른 스레드가 끼어든다. `updateAndGet()`처럼 한 번에 처리하는 메서드를 쓴다.
- **단일 스레드에서만 실행될 때**: 배열도 올바르게 동작한다. 그래도 나중에 `parallel()`이 붙거나 비동기로 바뀌면 조용히 틀리므로, 반복문이나 리듀스로 바꿀 수 있는지 먼저 본다.

### 람다 객체의 동일성

```java
static IntSupplier nonCapturing() {
    return () -> 1;
}

static IntSupplier capturing(int value) {
    return () -> value;
}
```

각 메서드를 두 번 호출해 `==`로 비교하면 결과가 다르다.

```text
캡처 없음: true
캡처 있음: false
```

보관할 값이 없는 람다는 객체 하나를 다시 썼고, 값을 캡처한 람다는 호출할 때마다 새 객체를 만들었다.
이것도 구현의 선택이다.
[JLS 15.27.4](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.27.4)는 새 객체를 만들지, 기존 객체를 쓸지 예측할 수 없다고 정한다.
그래서 람다를 `==`로 비교하거나 `synchronized`의 락으로 쓰지 않는다.
리스너를 등록했다가 해제할 때도 같은 람다 식을 다시 쓰지 말고, 등록한 객체를 변수에 담아 두었다가 넘긴다.

## JavaScript 클로저와의 차이

JavaScript 의 함수는 값을 복사하지 않고 **변수 자체**를 참조한다.

```javascript
let count = 1;
const read = () => count;
const increase = () => { count++; };

count = 100;
console.log(read());    // 100
increase();
console.log(count);     // 101
```

함수를 만든 뒤에 바꾼 값이 보이고, 함수 안에서 바꾼 값이 바깥에서도 보인다.
Java 에서는 같은 코드가 컴파일되지 않는다.

ECMAScript 명세에서 함수 객체는 `[[Environment]]`라는 내부 슬롯에 자신이 만들어진 환경(Environment Record)의 참조를 [보관한다](https://tc39.es/ecma262/multipage/ordinary-and-exotic-objects-behaviours.html#sec-ecmascript-function-objects).
"컨텍스트를 보관한다"는 표현에 글자 그대로 맞는 쪽은 JavaScript 다.

이 차이는 반복문에서 잘 드러난다.

```javascript
const withVar = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
console.log(withVar.map((f) => f()));   // [ 3, 3, 3 ]

const withLet = [];
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withLet.map((f) => f()));   // [ 0, 1, 2 ]
```

`var`로 선언한 `i`는 하나뿐이라 세 함수가 같은 변수를 보고, 반복이 끝난 뒤의 값 3을 읽는다.
`let`은 반복마다 [새 환경을 만들어](https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-createperiterationenvironment) 값을 옮겨 담으므로 함수마다 다른 변수를 본다.
Java 는 `int current = i;`를 직접 쓰게 해서, `var` 예제처럼 모든 함수가 마지막 값을 읽는 실수를 컴파일할 때 막는다.

| 비교 | Java 람다 | JavaScript 함수 |
| --- | --- | --- |
| 보관하는 것 | 쓰는 값의 복사본 | 변수가 들어 있는 환경의 참조 |
| 캡처한 지역 변수의 재할당 | 컴파일 오류 | 가능 |
| 함수를 만든 뒤 바뀐 값 | 지역 변수는 바뀔 수 없다 | 보인다 |
| 상태를 공유하는 방법 | 필드나 힙 객체를 명시적으로 쓴다 | 변수를 그대로 쓴다 |

## 직접 확인하는 방법

작성한 람다가 무엇을 캡처하는지 알고 싶으면 컴파일한 클래스를 `javap`으로 본다.

```bash
javac Capture.java
javap -c -p Capture
```

`invokedynamic` 줄의 시그니처에서 괄호 안을 읽는다.
오래 사는 람다인데 바깥 클래스의 타입이 들어 있으면 `this`를 캡처하고 있다는 뜻이다.

운영 중에 메모리가 줄지 않는다면 힙 덤프에서 그 객체를 참조하는 경로를 본다.
경로에 `$$Lambda`가 들어간 클래스가 있으면 람다가 붙잡고 있는 것이다.

## 관련 문서

- [JVM 튜닝 실전](./jvm-tuning.md): 메모리 구조와 힙 덤프 분석
- [Strategy Pattern](../architecture/patterns/strategy-pattern.md): 함수형 인터페이스와 람다로 전략을 표현하는 방법
