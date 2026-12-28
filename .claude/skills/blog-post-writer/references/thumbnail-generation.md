# 대표 썸네일 만들기

새 글에 대표 이미지가 필요하거나 사용자가 요청했을 때 적용한다.
글의 핵심 구조를 읽고 장면 파일을 쓰면, `fos-blog` 의 명령이 이미지로 그린다.

## 장면 고르기

1. 글의 핵심 동작 하나를 문장으로 적는다. 예: "가운데 층만 되돌아가 여러 번 실행한다". 글 전체를 요약하지 않는다.
2. 그 문장의 명사를 물체로, 동사를 배치나 화살표로 옮긴다. 같은 주제의 다른 글에도 맞는 장면이면 다시 고른다.
3. 가장 중요한 물체 한 곳에만 `amber` 를 쓴다. 나머지는 `ivory` 와 `steel` 로 둔다. `red` 는 막힌 곳이나 시작점처럼 뜻이 다른 하나에만 쓴다.
4. 물체의 종류는 넷 이하, 되풀이하는 줄은 셋 이하로 둔다. 목록에서는 184x104 로 보인다.

글자, 숫자, 로고, 그라데이션, 빛 번짐은 넣지 않는다. 회사와 상품의 이름은 장면 파일의 주석에도 적지 않는다.

## 장면 파일

글과 같은 폴더의 `images/` 에 둔다. 이미지와 함께 커밋한다.

```text
<글 폴더>/images/<글 파일명>-thumbnail.scene.ts
<글 폴더>/images/<글 파일명>-thumbnail.png
```

첫 줄 주석에 위에서 적은 문장을 남긴다. 작성 예는 [루프 트랜스포머의 장면 파일](../../../../AI/llm/images/looped-transformer-recurrent-depth-thumbnail.scene.ts)이다.

형식은 `fos-blog` 의 `docs/features/post-cards/design.md`, 쓸 수 있는 도우미는 `scripts/thumbnail/kit.ts` 를 읽는다.

## 만들고 확인하기

저장소 루트에서 실행한다. `FOS_BLOG` 는 `pnpm install` 을 마친 `fos-blog` 의 경로다. 명령이 그 폴더에서 돌기 때문에 장면 파일은 절대 경로로 넘긴다.

```bash
pnpm -s -C "$FOS_BLOG" thumbnail "$PWD/<글 폴더>/images/<글 파일명>-thumbnail.scene.ts" --preview
```

1600x900 이미지와 184x104 미리보기를 모두 열어 확인한다.

- 화살표나 앞의 물체가 중요한 부분을 가리지 않는다.
- 물체끼리 파고들거나, 길이 엉뚱한 곳에서 끊겨 보이지 않는다.
- 작은 크기에서도 중심 물체와 움직임을 알아볼 수 있다. 알아보기 어려우면 물체를 줄이고 크게 그린다.
- 물체의 색이 바탕색에 묻히지 않는다.

## frontmatter

기존 값을 보존하면서 상대 경로를 추가하고 검사한다.

```yaml
thumbnail: ./images/<글 파일명>-thumbnail.png
```

```bash
node .claude/skills/blog-post-writer/scripts/validate_thumbnail.ts <글.md>
```

검증이 실패하면 잘못된 `thumbnail` 값을 남기지 않는다. 썸네일이 없는 글은 블로그가 제목에 맞는 그림을 대신 그린다.
