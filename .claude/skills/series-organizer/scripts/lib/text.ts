// scan_series 와 apply_series 가 함께 쓰는 파일 읽기와 경로 표기.
import { readFileSync } from "node:fs";

/**
 * 파일을 UTF-8 로 읽고 줄바꿈을 `\n` 으로 통일한다.
 * UTF-8 이 아니면 예외를 던진다. 깨진 글자로 바꿔 읽으면 apply_series 가 원문을 망가뜨린 채 저장한다.
 */
export function readText(file: string): string {
  return decodeText(readFileSync(file));
}

export function decodeText(bytes: Uint8Array): string {
  // ignoreBOM: true 는 이름과 달리 BOM 을 지우지 않고 남긴다는 뜻이다.
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes).replace(/\r\n?/g, "\n");
}

/** 줄 끝의 `\n` 을 남긴 채 줄로 나눈다. 이어 붙이면 원문이 된다. */
export function splitLines(text: string): string[] {
  return text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
}

/** 경로 조각을 이어 붙이고 `./` 와 겹친 `/` 만 없앤다. path.join 과 달리 `..` 은 그대로 둔다. */
export function pathOf(...parts: string[]): string {
  const joined = parts.join("/");
  const names = joined.split("/").filter((name) => name !== "" && name !== ".");
  return (joined.startsWith("/") ? "/" : "") + names.join("/") || ".";
}
