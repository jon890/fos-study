#!/usr/bin/env node
// 승인된 시리즈 매핑을 .md frontmatter 에 적용한다.
//
// 입력 JSON(파일 또는 stdin):
//   [{"path": "java/spring-batch/0.1-introduce.md", "series": "죽음의 스프링 배치", "seriesOrder": 1}, ...]
//
// 안전 가드:
// - 기존 frontmatter 가 있으면 series/seriesOrder 키만 추가하거나 갱신하고 나머지 키는 보존한다.
// - 본문(첫 H1 등)은 건드리지 않는다. 다만 줄바꿈이 CRLF 인 글은 LF 로 저장된다.
// - frontmatter 가 없던 글은 본문 맨 앞에 새 블록을 만들고, 블록과 본문 사이에 빈 줄 1개를 둔다.
//
// YAML 전체를 파싱하지 않고 줄 단위로만 고친다. 파싱한 뒤 다시 쓰면 글마다 다른
// 들여쓰기, 따옴표, 리스트 표기가 바뀌어 의도하지 않은 변경이 생긴다.
//
// 사용법:
//   node apply_series.ts mapping.json            # 적용
//   node apply_series.ts --dry-run mapping.json  # 변경 미리보기(diff)
//   cat mapping.json | node apply_series.ts -    # stdin
//
// 종료 코드: 0 성공, 1 매핑이나 글이 잘못됨, 2 사용법 오류
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { decodeText, pathOf, readText, splitLines } from "./lib/text.ts";
import { unifiedDiff } from "./lib/unified_diff.ts";

const USAGE = "usage: apply_series.ts [-h] [--dry-run] mapping";
const OPTIONS = {
  "dry-run": { type: "boolean", default: false },
  help: { type: "boolean", short: "h", default: false },
} as const;

// 들여쓰지 않은 series/seriesOrder 키만 찾는다.
// 들여쓴 `  series:` 는 다른 키의 하위 값일 수 있어 건드리지 않는다.
const TOP_KEY = /^(series|seriesOrder)\s*:/;

interface SeriesItem {
  path: string;
  series: string;
  seriesOrder: number;
}

/**
 * frontmatter 줄(줄바꿈 포함)과 본문으로 나눈다. frontmatter 가 없으면 null.
 * 닫는 `---` 는 첫 단독 `---` 줄로 본다. 닫는 줄이 없으면 frontmatter 가 아니다.
 */
function splitFrontmatter(text: string): { frontmatter: string[]; body: string } | null {
  if (!text.startsWith("---\n")) return null;
  const lines = splitLines(text);
  const end = lines.findIndex((line, index) => index > 0 && /^---\n?$/.test(line));
  if (end === -1) return null;
  return { frontmatter: lines.slice(1, end), body: lines.slice(end + 1).join("") };
}

/**
 * 기존 series/seriesOrder 키와 그 아래 들여쓴 줄을 함께 뺀다.
 * `series: |` 나 `series:\n  - a` 처럼 값이 여러 줄이면 키 줄만 지울 때 들여쓴 줄이 남아 YAML 이 깨진다.
 */
function withoutSeriesKeys(frontmatter: string[]): string[] {
  const kept: string[] = [];
  let skipping = false;
  for (const line of frontmatter) {
    skipping = TOP_KEY.test(line) || (skipping && /^[ \t]/.test(line));
    if (!skipping) kept.push(line);
  }
  return kept;
}

function yamlScalar(value: unknown): string {
  if (typeof value !== "string") return String(value);
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function applySeries(text: string, item: SeriesItem): string {
  const seriesLines = `series: ${yamlScalar(item.series)}\nseriesOrder: ${item.seriesOrder}\n`;
  const split = splitFrontmatter(text);
  // 새 frontmatter 를 만들 때만 본문 앞의 빈 줄을 1개로 맞춘다.
  if (split === null) return `---\n${seriesLines}---\n\n${text.replace(/^\n+/, "")}`;
  return `---\n${withoutSeriesKeys(split.frontmatter).join("")}${seriesLines}---\n${split.body}`;
}

function quoted(value: unknown): string {
  return typeof value === "string" ? `'${value}'` : String(value);
}

/** 매핑 전체를 먼저 검증해, 중간에 실패해 일부 글만 바뀌는 일을 막는다. */
function validate(mapping: Array<Partial<SeriesItem>>): string[] {
  const errors: string[] = [];
  mapping.forEach((item, index) => {
    for (const key of ["path", "series", "seriesOrder"]) {
      if (!Object.hasOwn(item, key)) errors.push(`item ${index}: '${key}' 키 누락`);
    }
    const order = item.seriesOrder ?? null;
    if (Object.hasOwn(item, "seriesOrder") && (order === null || !Number.isInteger(order) || order < 0)) {
      errors.push(`item ${index}: seriesOrder 는 0 이상 정수여야 함 (got ${quoted(order)})`);
    }
    if (typeof item.series === "string" && item.series.includes("\n")) {
      errors.push(`item ${index}: series 명에 줄바꿈을 넣을 수 없음`);
    }
    const file = item.path ?? null;
    if (file !== null && !statSync(file, { throwIfNoEntry: false })?.isFile()) {
      errors.push(`item ${index}: 파일 없음 -> ${file}`);
    }
  });
  return errors;
}

function readArgs(args: string[]) {
  try {
    const parsed = parseArgs({ args, options: OPTIONS, allowPositionals: true });
    if (!parsed.values.help && parsed.positionals.length !== 1) return usageError("매핑 JSON 파일 하나 또는 '-'(stdin)를 주세요");
    return parsed;
  } catch (error) {
    return usageError((error as Error).message);
  }
}

function usageError(message: string): never {
  console.error(`${USAGE}\napply_series.ts: error: ${message}`);
  process.exit(2);
}

function main(): void {
  const { values, positionals } = readArgs(process.argv.slice(2));
  if (values.help) {
    console.log(USAGE);
    return;
  }
  const dryRun = values["dry-run"];
  const source = positionals[0];
  const mapping = JSON.parse(source === "-" ? decodeText(readFileSync(0)) : readText(source)) as SeriesItem[];

  const errors = validate(mapping);
  if (errors.length > 0) {
    console.error("매핑 검증 실패 (아무것도 쓰지 않음):");
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  let changed = 0;
  for (const item of mapping) {
    const file = pathOf(item.path);
    const before = readText(file);
    const after = applySeries(before, item);
    if (before === after) {
      console.log(`[skip] ${file} (변경 없음)`);
      continue;
    }
    changed += 1;
    if (dryRun) {
      console.log(unifiedDiff(splitLines(before), splitLines(after), file, `${file} (after)`));
    } else {
      writeFileSync(file, after);
      console.log(`[write] ${file}  series=${quoted(item.series)} order=${item.seriesOrder}`);
    }
  }
  console.log(`\n${dryRun ? "(dry-run) " : ""}변경 대상 ${changed}건`);
}

main();
