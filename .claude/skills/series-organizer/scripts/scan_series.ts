#!/usr/bin/env node
// fos-study 시리즈 후보 스캐너.
//
// 폴더별 .md 파일명의 선행 번호(`0.1`, `05`, `1_`, `2-` 등)를 읽어
// 버전 번호처럼 정렬하고 seriesOrder 를 1, 2, 3... 정수로 제안한다.
// README.md 는 시리즈 글에서 제외한다(시리즈명을 추론할 때만 쓴다).
//
// 번호가 있는 글이 2편 이상이면 strong(바로 묶기 가능),
// 번호는 없지만 글이 3편 이상이면 medium(사람이 순서를 정해야 함),
// 그 외는 weak 로 등급을 매긴다.
//
// 사용법:
//   node scan_series.ts <folder> [<folder> ...]   # 지정 폴더만
//   node scan_series.ts --root <repo-root>        # 하위 폴더 자동 탐지
//   node scan_series.ts --json ...                # 기계 판독용 JSON
//
// 종료 코드: 0 성공, 1 글을 읽지 못함, 2 사용법 오류
import { existsSync, lstatSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathOf, readText } from "./lib/text.ts";

const USAGE = "usage: scan_series.ts [-h] [--root ROOT] [--json] [folders ...]";
const OPTIONS = {
  root: { type: "string" },
  json: { type: "boolean", default: false },
  help: { type: "boolean", short: "h", default: false },
} as const;

type Strength = "strong" | "medium" | "weak";
const STRENGTH_ORDER: Record<Strength, number> = { strong: 0, medium: 1, weak: 2 };

// JSON 출력의 키 순서는 이 객체를 만드는 순서를 따른다.
interface Post {
  file: string;
  path: string;
  h1: string | null;
  has_frontmatter: boolean;
  order_key?: number[];
  suggested_order: number | null;
}

interface FolderResult {
  folder: string;
  suggested_series: string;
  numbered_count: number;
  unnumbered_count: number;
  strength: Strength;
  numbered: Post[];
  unnumbered: Post[];
}

/**
 * 파일명 선행 번호를 정수 배열로 바꾼다. 없으면 null.
 *
 * '0.1-introduce.md' -> [0, 1], '05_foo.md' -> [5], '1-bar.md' -> [1]
 * 앞 숫자부터 차례로 비교하므로 소수점과 언더스코어 체계가 섞여도 순서가 일정하다.
 */
function parseOrderKey(name: string): number[] | null {
  const match = /^\d+(?:[._]\d+)*/.exec(name);
  return match === null ? null : match[0].split(/[._]/).map(Number);
}

function compareOrderKeys(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

/** 글을 읽는다. 폴더이거나 권한이 없어 읽지 못하면 null, UTF-8 이 아니면 예외다. */
function readPost(file: string): string | null {
  try {
    return readText(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).syscall !== undefined) return null;
    throw error;
  }
}

/** 본문 첫 H1(`# 제목`)의 글자. frontmatter 가 있으면 건너뛴다. */
function firstH1(text: string): string | null {
  let inFrontmatter = false;
  for (const [index, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (index === 0 && line === "---") {
      inFrontmatter = true;
    } else if (inFrontmatter) {
      if (line === "---") inFrontmatter = false;
    } else if (line.startsWith("# ")) {
      return line.slice(2).trim();
    }
  }
  return null;
}

function isDirectory(target: string): boolean {
  return statSync(target, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

/** 폴더 바로 아래의 이름을 정렬해 돌려준다. 읽지 못하는 폴더는 비어 있는 것으로 본다. */
function namesIn(folder: string): string[] {
  try {
    return readdirSync(folder).sort();
  } catch {
    return [];
  }
}

function postNamesIn(folder: string): string[] {
  return namesIn(folder).filter((name) => name.endsWith(".md") && name.toLowerCase() !== "readme.md");
}

function scanFolder(folder: string): FolderResult {
  const names = postNamesIn(folder);
  const numbered: Array<Post & { order_key: number[] }> = [];
  const unnumbered: Post[] = [];
  for (const name of names) {
    const file = pathOf(folder, name);
    const text = readPost(file);
    const post = {
      file: name,
      path: file,
      h1: text === null ? null : firstH1(text),
      has_frontmatter: text !== null && /^---(\n|$)/.test(text),
    };
    const orderKey = parseOrderKey(name);
    // 번호가 없는 글의 순서는 사람이 정한다.
    if (orderKey === null) unnumbered.push({ ...post, suggested_order: null });
    else numbered.push({ ...post, order_key: orderKey, suggested_order: null });
  }
  numbered.sort((a, b) => compareOrderKeys(a.order_key, b.order_key));
  numbered.forEach((post, index) => {
    post.suggested_order = index + 1;
  });

  // 시리즈명 추론: README H1 > 첫 번호글 H1 > 폴더명
  const readme = pathOf(folder, "README.md");
  const readmeText = existsSync(readme) ? readPost(readme) : null;
  const readmeH1 = readmeText === null ? null : firstH1(readmeText);
  const folderName = folder === "." ? "" : path.basename(folder);

  let strength: Strength = "weak";
  if (numbered.length >= 2) strength = "strong";
  else if (names.length >= 3) strength = "medium";

  return {
    folder,
    suggested_series: readmeH1 || numbered[0]?.h1 || folderName,
    numbered_count: numbered.length,
    unnumbered_count: unnumbered.length,
    strength,
    numbered,
    unnumbered,
  };
}

/** 하위 폴더 중 글이 2편 이상인 곳을 후보로 고른다. `.git` 처럼 점으로 시작하는 폴더는 뺀다. */
function discoverFolders(root: string): string[] {
  const found: string[] = [];
  for (const entry of namesIn(root)) {
    const folder = pathOf(root, entry);
    if (entry.startsWith(".") || !isDirectory(folder)) continue;
    if (postNamesIn(folder).length >= 2) found.push(folder);
    // 심볼릭 링크 폴더는 그 폴더만 보고 아래로 내려가지 않는다.
    if (!lstatSync(folder).isSymbolicLink()) found.push(...discoverFolders(folder));
  }
  return found;
}

function describePost(post: Post): string {
  return `${post.file}  <- ${post.h1 ?? "None"}${post.has_frontmatter ? " (frontmatter 있음)" : ""}`;
}

function printForHuman(results: FolderResult[]): void {
  const sorted = results.toSorted(
    (a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength] || (a.folder < b.folder ? -1 : a.folder > b.folder ? 1 : 0),
  );
  for (const result of sorted) {
    console.log(`\n=== [${result.strength}] ${result.folder}`);
    console.log(`    시리즈명(제안): ${result.suggested_series}`);
    console.log(`    번호글 ${result.numbered_count}편 / 번호없음 ${result.unnumbered_count}편`);
    for (const post of result.numbered) {
      console.log(`      ${String(post.suggested_order).padStart(2)}. ${describePost(post)}`);
    }
    for (const post of result.unnumbered) console.log(`       ?. ${describePost(post)}  [순서 미정]`);
  }
}

function readArgs(args: string[]) {
  try {
    return parseArgs({ args, options: OPTIONS, allowPositionals: true });
  } catch (error) {
    return usageError((error as Error).message);
  }
}

function usageError(message: string): never {
  console.error(`${USAGE}\nscan_series.ts: error: ${message}`);
  process.exit(2);
}

function main(): void {
  const { values, positionals } = readArgs(process.argv.slice(2));
  if (values.help) {
    console.log(USAGE);
    return;
  }

  const targets = values.root ? discoverFolders(pathOf(values.root)) : [];
  targets.push(...positionals.map((folder) => pathOf(folder)));
  if (targets.length === 0) usageError("폴더를 지정하거나 --root 를 주세요");

  const results = targets.filter(isDirectory).map(scanFolder);
  if (values.json) console.log(JSON.stringify(results, null, 2));
  else printForHuman(results);
}

main();
