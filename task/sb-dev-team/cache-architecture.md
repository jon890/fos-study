---
tags: [tasks]
description: "여러 서버의 인메모리 캐시를 MQ Fanout으로 함께 갱신하는 구조를 설명한다. 하위 클래스가 따로 둔 Map은 공통 락이 보호하지 않아 같은 락을 적용해야 했다."
---

# Spring Boot 인메모리 캐시 구조: 다중 인스턴스 정합성

**진행 기간**: 2023.03 ~ 2024.02

스포츠 베팅 백엔드의 인메모리 캐시 구조를 정리한 글이다. **다중 서버 환경에서 캐시 정합성을 어떻게 유지하는지**가 핵심이다. Ehcache와 자체 `Map` 캐시 두 종류를 상황에 맞게 쓰고, 어드민에서 데이터가 바뀌면 MQ Fanout으로 모든 서버가 함께 갱신한다. 락을 가진 공통 기반 클래스와 MQ 갱신 구조는 팀에 이미 있었다. 나는 언어 캐시의 갱신과 조회에 락을 적용하고, 요청마다 만들던 응답 객체를 캐시에서 재사용하게 했으며, 추천 프로그램 캐시와 화이트리스트 캐시를 붙였다.

> 내부 공통 추상 기반 클래스명은 일반화(`ReloadableCache` 등)해서 표기했다. 구조와 의사결정 중심으로 읽으면 된다.

---

## 캐시 두 종류: 언제 어떤 걸 쓰나

캐시는 **리로드 제어의 주체**에 따라 둘로 나눴다.

### 1. Ehcache (JSR-107, `@Cacheable`)

`ehcache.xml`에 선언하고 `@Cacheable`로 사용한다. TTL 기반 자동 만료에 맡기는 데이터에 쓴다. 주로 DB 조회 결과를 메서드 단위로 캐싱할 때.

```xml
<cache-template name="default">
    <expiry>
        <ttl unit="seconds">60</ttl>
    </expiry>
    <listeners>
        <listener>
            <class>...CacheEventLogger</class>
            <event-firing-mode>ASYNCHRONOUS</event-firing-mode>
            <events-to-fire-on>CREATED</events-to-fire-on>
            <events-to-fire-on>EXPIRED</events-to-fire-on>
        </listener>
    </listeners>
    <heap>10000</heap>
</cache-template>

<!-- 데이터 성격에 따라 TTL을 다르게 설정 -->
<cache alias="WHITE_LIST" uses-template="default">
    <expiry><ttl unit="minutes">10</ttl></expiry>
</cache>

<cache alias="static_banners" uses-template="default">
    <expiry><ttl unit="days">1</ttl></expiry>
</cache>

<cache alias="external_vendor_status" uses-template="default">
    <expiry><ttl>10</ttl></expiry>   <!-- 10초: 실시간성 필요 -->
</cache>
```

`CacheEventLogger`를 달아 캐시 생성/만료 이벤트를 비동기로 로깅한다. 운영 중에 캐시가 언제 갱신되는지 추적하는 데 유용하다.

### 2. 인메모리 Map 캐시: 사내 공통 추상 기반

JVM 내부 `ConcurrentMap`으로 직접 관리하는 방식이다. 이벤트/설정 데이터처럼 **TTL 만료로 풀기에 부적절하고, 명시적 리로드 제어가 필요한 경우**에 쓴다. 팀이 공통으로 쓰는 추상 기반 클래스를 상속해서 만든다.

```java
// 개념 설명용 의사코드: 실제 기반 클래스는 사내 공통 인프라
public abstract class ReloadableCache<T, Key> {
    protected final ConcurrentMap<Key, T> configMap = new ConcurrentHashMap<>();
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();

    @PostConstruct
    public abstract void reload();            // 서버 기동 시 자동 로드
    public abstract DataTable watchedTable(); // 이 테이블 변경에 반응
}

public abstract class ReloadableKeyedCache<T, Key> extends ReloadableCache<T, Key> {
    protected final List<T> configList = new ArrayList<>();

    public void reload() {
        writeLockJob(() -> {
            configList.clear();
            configMap.clear();
            List<T> loaded = loadFromRepo();
            configList.addAll(loaded);
            loaded.forEach(a -> configMap.put(key(a), a));
        });
    }

    protected abstract List<T> loadFromRepo();
    protected abstract Key key(T t);
}
```

각 캐시는 이 클래스를 상속해 `loadFromRepo()`, `key()`, `watchedTable()`만 구현하면 된다.

```java
// 개념 설명용 의사코드: 프로그램 목록 캐시
@Component
class ProgramListCache extends ReloadableKeyedCache<ProgramEvent, Long> {
    protected List<ProgramEvent> loadFromRepo() {
        return repository.findAllActive(...).stream()
                .map(Event::toProgramEvent).toList();
    }
    public DataTable watchedTable() { return DataTable.PROGRAM_EVENT; }
}
```

공통 추상 클래스가 락, Map 구조와 리로드 흐름을 맡는다. 새 캐시는 `loadFromRepo()`, `key()`, `watchedTable()`만 구현하므로 캐시마다 상태 관리 코드를 반복하지 않는다.

---

## 캐시 정합성: MQ Fanout

백엔드 서버가 여러 대 뜨는 환경에서 어드민이 데이터를 변경하면 모든 서버의 캐시를 동시에 갱신해야 한다. MQ Fanout으로 풀었다.

```mermaid
flowchart TD
    A["어드민 백엔드<br/>POST /api/v2/admin/service/refresh"] --> B["서비스 계층 reloadMemory(tableName)"]
    B --> C["DataPublisher.reloadMemory(tableName)"]
    C --> D["MQ Fanout 발행 (FANOUT_STATIC_DATA 토픽)"]
    D --> S1[백엔드 서버1]
    D --> S2[백엔드 서버2]
    D --> S3["... (모두 동시 수신)"]
    S1 --> L["리스너가 watchedTable() 일치하는 캐시만 reload()"]
    S2 --> L
    S3 --> L
```

Fanout이라 모든 인스턴스가 동시에 같은 메시지를 받는다. 특정 서버만 갱신되는 상황이 발생하지 않는다.

### 발행: 어드민 백엔드

어드민 백엔드에 캐시 갱신 전용 엔드포인트를 뒀다.

```kotlin
// 개념 설명용 의사코드
@RestController
@RequestMapping("/api/v2/admin/service/refresh")
class RefreshResource(private val service: ServiceService) {

    @PostMapping
    fun refreshCache(@RequestBody dto: RefreshDto): BaseResponse<*> {
        when (dto.type) {
            MEMORY -> dto.tableNames?.forEach(service::reloadMemory)  // 인메모리 캐시
            EHCACHE -> dto.cacheNames?.forEach(service::reloadCache)  // Ehcache
        }
        return BaseResponse.ok()
    }
}
```

- `MEMORY + tableName`: 리로드 가능 캐시를 특정 테이블 이름으로 리로드
- `EHCACHE + cacheName`: Ehcache의 특정 캐시를 clear

어드민 프론트엔드에서 화이트리스트/이벤트 등을 수정한 후 이 API를 호출해 즉시 반영한다.

---

## MQ 이중화: RabbitMQ / Azure Service Bus

팀 코드베이스에는 인프라 벤더가 둘(NHN Cloud의 RabbitMQ / Azure Service Bus)이어서, MQ 구현체를 환경 프로필 애너테이션으로 분기하는 공통 패턴이 이미 있었다. 발행 구현체, 갱신 명령 형식, 백엔드의 수신 처리와 MQ 이중화는 다른 담당자가 만들었다. 나는 어드민에서 갱신을 요청하는 쪽과, 이 구조를 쓰는 언어 캐시와 추천 프로그램 캐시를 맡았다. 아래는 그 공통 패턴을 이해하기 위한 맥락이다.

```java
// 개념 설명용 의사코드
@Configuration
@DataPublisher.rabbitmq   // Profile: !azure
public static class RabbitMqDataPublisher extends DataPublisher {
    public void reloadMemory(DataTable table) {
        template.convertAndSend(EXCHANGE_STATIC_DATA, "",
            ReloadCommand.toJson(ReloadType.MEMORY, table));
    }
}

@Configuration
@DataPublisher.azure      // Profile: azure
public static class ServiceBusDataPublisher extends DataPublisher {
    public void reloadMemory(DataTable table) {
        template.convertAndSend(EXCHANGE_STATIC_DATA,
            ReloadCommand.toJson(ReloadType.MEMORY, table));
    }
}
```

인터페이스(`DataPublisher`)가 동일해서 나머지 코드는 MQ 종류에 관계없이 그대로 동작한다. 환경 프로필만 바꾸면 된다. `if (azure) ... else ...` 분기로 풀면 로직이 뒤엉키는데, 프로필 기반 애너테이션, 동일 인터페이스로 풀면 두 구현이 호출부에 대해 투명해진다. 수신 측 리스너도 같은 방식으로 분리되어 있다.

---

## 수신: 명령 디스패치

메시지를 받은 백엔드는 `ReloadCommand`의 타입에 따라 처리한다.

```java
// 개념 설명용 의사코드
public void onReloadStaticData(String json) {
    ReloadCommand cmd = ReloadCommand.fromJson(json);
    switch (cmd.getType()) {
        case ALL_EHCACHE:
            cacheManager.getCacheNames().forEach(n -> cacheManager.getCache(n).clear());
            break;
        case EHCACHE:
            cacheManager.getCache(cmd.getCacheName()).clear();
            break;
        case ALL_MEMORY:
            applicationContext.getBeansOfType(ReloadableCache.class).values()
                .forEach(ReloadableCache::reload);
            break;
        case MEMORY:
            applicationContext.getBeansOfType(ReloadableCache.class).values().stream()
                .filter(c -> c.watchedTable() == cmd.getTable())
                .forEach(ReloadableCache::reload);
            break;
    }
}
```

"어떤 테이블이 바뀌었다"는 정보 하나로 **자신이 구독 중인 캐시만 리로드**하는 구조다. 개별 캐시는 자신이 어느 테이블을 봐야 하는지만 알면 되고, 중앙 디스패처가 필터링을 담당한다.

---

## 동시성: ReentrantReadWriteLock

`reload()`는 `writeLock`을 잡고 실행하고, 조회(`list()`, `one()`)는 `readLock`을 잡는다. 리로드 중에 다른 스레드가 불완전한 데이터를 읽는 상황을 방지한다.

```java
// 개념 설명용 의사코드
public void reload() {
    writeLockJob(() -> {      // 쓰기 락: 리로드 중 읽기 차단
        configList.clear();
        configMap.clear();
        List<T> loaded = loadFromRepo();
        configList.addAll(loaded);
        loaded.forEach(a -> configMap.put(key(a), a));
    });
}

public List<T> list() {
    return readLockJob(() -> new ArrayList<>(configList));  // 읽기 락
}
```

`ConcurrentMap`만으로는 부족하다: put/get 원자성은 있지만 "clear, 여러 put"처럼 **여러 연산을 묶은 스냅샷 일관성**은 보장 못 한다. 읽기/쓰기 락으로 그 구간을 감싸야 리로드 중에 "절반쯤 비어 있는 Map"이 응답으로 나가지 않는다.

읽기/쓰기 락을 적용한 뒤 리로드 중 빈 상태가 응답되는 문제는 재현되지 않았다. 단일 Map 연산의 안전성과 여러 연산을 묶은 스냅샷 일관성은 별도로 다뤄야 했다.

---

## 서버 기동 시 자동 로드

`@PostConstruct`로 `reload()`를 호출해서 서버가 뜰 때 자동으로 DB에서 캐시를 채운다. 콜드 스타트 문제가 없다: 첫 요청이 들어오기 전에 캐시가 이미 채워져 있다.

---

## 공통 기반을 쓰면서 확인한 점

락과 리로드 흐름은 팀의 공통 추상 클래스가 맡는다. 새 캐시는 abstract 메서드 3개(`loadFromRepo`, `key`, `watchedTable`)만 구현하면 된다. 다만 하위 클래스가 `Map`을 따로 두면 공통 클래스의 락이 그 `Map`까지 보호하지는 않는다. 언어 캐시가 로케일별 `Map`을 따로 갖게 되면서, 그 `Map`을 갱신하고 조회하는 구간에도 같은 락을 적용해야 했다.

어드민과 백엔드는 **"테이블 이름(enum), 명령 타입"** 두 필드로 갱신 대상을 주고받는다. 캐시가 새로 추가돼도 어드민 코드는 enum 값 하나만 더하면 된다.

PR 템플릿에 새 캐시 추가 확인 항목을 넣었다. "테이블 enum 등록", "`@PostConstruct reload()` 구현", "어드민 enum 갱신"을 확인하면서 한쪽만 등록하는 실수를 줄였다.

---

## 지금 보면

2년 지난 지금 다시 본다면:

- **`ReloadableCache`를 Bean 자동 스캔에 의존**하는 부분(`applicationContext.getBeansOfType`)은 편했지만 런타임에만 바인딩이 검증된다. Spring의 `@EventListener` 기반으로 명시적 이벤트 구독으로 갔어도 괜찮았겠다.

반대로 유지할 만한 점은 **공통 기반이 얇다**는 것이다. 추천 프로그램 캐시를 붙일 때도 락과 리로드 코드를 다시 쓰지 않았다.

---

## 관련 문서

- [IP 화이트리스트 구현](./whitelist.md): Ehcache, 공통 기반 캐시를 함께 쓴 사례
- [추천 프로그램 시스템](./referral-program.md): `ReloadableKeyedCache` 기반 캐시의 실 예시
