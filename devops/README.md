# DevOps

인프라·배포·모니터링 학습 기록.

## 하위 주제

- [Docker](./docker/README.md) — 컨테이너, HealthCheck, 프로세스 격리
- [Kubernetes](./k8s/README.md) — Pod, Service, Ingress, Helm, Argo CD

## 네트워크 / 운영

- [Envoy Proxy](./envoy-proxy.md) — L7 프록시, 서비스 메시 기반
- [Graceful Shutdown](./graceful-shutdown.md) — 무중단 배포를 위한 종료 처리
- [종료 신호가 애플리케이션까지 도달하는 과정](./termination-signal-process-layers.md) — 컨테이너와 프로세스 계층별 신호 전달

## 배포 자동화

- [PR 은 변경 조각만 남기고, 버전과 릴리스는 머지 뒤 봇이 정한다](./atomic-git-release-publication.md) — 버전 충돌 없는 자동 발행 구조와 한 번의 push
