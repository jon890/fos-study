# DevOps

## 쿠버네티스

- [컨테이너와 쿠버네티스가 필요한 이유](./k8s/why-kubernetes.md) — 기본기 연재의 첫 편. jar 배포가 무너지는 지점과 클러스터 구성
- [외부 트래픽은 어떻게 Pod까지 닿는가](./k8s/external-traffic-path.md) — API Gateway 를 없애고 직접 노출한 연재의 첫 편

## 컨테이너

- [Docker 기본기](./docker/docker.md) — 컨테이너 개념, 이미지, 레이어
- [Dockerfile의 HealthCheck](./docker/health-check.md) — 컨테이너 상태 확인 지시어
- [리눅스에서 프로세스를 격리시키는 방법](./docker/linux-process-isolation.md) — Namespace, Cgroup 기반 격리 원리
- [Docker에서 좀비 프로세스가 쌓이는 이유](./docker/pid1-zombie-tini.md) — PID 1 문제와 tini

## 네트워크와 운영

- [Envoy Proxy](./envoy-proxy.md) — L7 프록시, 서비스 메시 기반
- [Graceful Shutdown](./graceful-shutdown.md) — 무중단 배포를 위한 종료 처리
- [종료 신호가 애플리케이션까지 도달하는 과정](./termination-signal-process-layers.md) — 컨테이너와 프로세스 계층별 신호 전달

## 배포 자동화

- [PR 은 변경 조각만 남기고, 버전과 릴리스는 머지 뒤 봇이 정한다](./atomic-git-release-publication.md) — 버전 충돌 없는 자동 발행 구조와 한 번의 push
