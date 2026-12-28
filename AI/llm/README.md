---
title: LLM 내부 구조
description: 모델이 다음 토큰을 계산하는 방식과 환각이 생기는 까닭
---

# LLM 내부 구조

## 읽는 순서

1. [Transformer는 입력을 어떻게 다음 토큰 확률로 바꾸는가](./transformer-from-tokens-to-logits.md)
   token과 embedding부터 Q·K·V, FFN, positional encoding, logits, KV cache까지 계산 흐름을 따라간다.
2. [다음 토큰 예측은 왜 환각과 긴 컨텍스트 실패로 이어지는가](./why-llms-hallucinate-and-lose-context.md)
   next-token 학습과 자동회귀 생성이 truthfulness, source faithfulness, 긴 context 활용과 어떻게 어긋날 수 있는지 설명한다.
3. [루프 트랜스포머는 파라미터를 늘리지 않고 어떻게 더 깊이 계산하는가](./looped-transformer-recurrent-depth.md)
   같은 레이어를 여러 번 실행할 때 메모리와 계산량이 어떻게 달라지고, 더 돌리면 왜 나빠지기도 하는지 설명한다.
4. [Lost in the Middle와 컨텍스트 관리](../agent/lost-in-the-middle-context-management.md)
   관찰된 한계를 context 조립, 상태 외부화, 구현자와 검토자 분리 같은 시스템 설계로 연결한다.

## 함께 보는 문서

- [멀티모달 LLM](./multimodal.md) — 텍스트 외에 이미지·음성·비디오를 함께 받는 모델의 입력 처리

## 문서별 경계

| 문서 | 중심 질문 | 다루지 않는 것 |
| --- | --- | --- |
| Transformer 계산 구조 | model 내부에서 token 하나가 어떻게 생성되는가 | 환각 완화 시스템의 상세 구현 |
| 루프 트랜스포머 | 레이어를 다시 실행하면 무엇이 늘고 무엇이 그대로인가 | 루프 모델의 학습 코드 |
| 환각과 긴 context | 왜 유창함이 사실성과 같지 않은가 | agent 상태 관리 절차 |
| context 관리 | model 한계를 시스템에서 어떻게 통제하는가 | Q·K·V 수식의 상세 유도 |
| 멀티모달 | 텍스트 외의 입력을 어떻게 함께 받는가 | 모달리티별 인코더의 학습 절차 |
