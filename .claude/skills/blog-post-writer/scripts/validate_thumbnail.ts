#!/usr/bin/env node
// 블로그 글의 thumbnail 앞표지와 로컬 이미지 파일을 검증한다.
//
// 사용법 (저장소 루트에서):
//   node .claude/skills/blog-post-writer/scripts/validate_thumbnail.ts <글.md>
//
// 종료 코드: 0 통과, 1 검증 실패나 글을 읽지 못함, 2 사용법 오류
import { readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";

const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);
const MAX_BYTES = 2 * 1024 * 1024;
const FRONT_MATTER = /^---\s*\n([\s\S]*?)\n---\s*\n/;
const THUMBNAIL = /^thumbnail:\s*['"]?([^'"\n]+)['"]?\s*$/m;
const PNG_SIGNATURE = Buffer.from("\x89PNG\r\n\x1a\n", "latin1");
// JPEG 에서 이미지 크기가 들어 있는 SOF 구간의 표시값
const JPEG_SIZE_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

interface ImageSize {
  width: number;
  height: number;
}

function imageSize(file: string): ImageSize | null {
  const data = readFileSync(file);
  if (data.subarray(0, 8).equals(PNG_SIGNATURE) && data.length >= 24) {
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  }
  if (data[0] !== 0xff || data[1] !== 0xd8) return null;

  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = data[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9) continue;
    if (JPEG_SIZE_MARKERS.has(marker)) {
      return { width: data.readUInt16BE(offset + 5), height: data.readUInt16BE(offset + 3) };
    }
    offset += data.readUInt16BE(offset);
  }
  return null;
}

// 심볼릭 링크를 풀어 실제 경로를 구한다. 없는 파일이면 있는 상위 폴더까지만 푼다.
function resolveReal(target: string): string {
  const absolute = path.resolve(target);
  try {
    return realpathSync(absolute);
  } catch {
    const parent = path.dirname(absolute);
    return parent === absolute ? absolute : path.join(resolveReal(parent), path.basename(absolute));
  }
}

function isInside(root: string, target: string): boolean {
  const relative = path.relative(root, target);
  return relative !== ".." && !relative.startsWith(`..${path.sep}`);
}

function validate(markdownPath: string): string[] {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(markdownPath)).replace(/\r\n?/g, "\n");
  const frontMatter = FRONT_MATTER.exec(text);
  if (!frontMatter) return ["thumbnail 앞표지가 없습니다"];

  const thumbnail = THUMBNAIL.exec(frontMatter[1]);
  if (!thumbnail) return ["thumbnail 값이 없습니다"];

  const errors: string[] = [];
  const relative = thumbnail[1].trim();
  if (!relative.startsWith("./") || relative.includes("?") || relative.includes("#")) {
    errors.push("thumbnail은 query와 fragment가 없는 ./ 상대 경로여야 합니다");
  }

  const candidate = resolveReal(path.resolve(resolveReal(path.dirname(markdownPath)), relative));
  if (!isInside(resolveReal(process.cwd()), candidate)) errors.push("thumbnail 경로가 저장소 루트를 벗어납니다");
  if (!ALLOWED_EXTENSIONS.has(path.extname(candidate).toLowerCase())) errors.push("지원하지 않는 이미지 확장자입니다");

  const stat = statSync(candidate, { throwIfNoEntry: false });
  if (!stat?.isFile()) {
    errors.push(`이미지 파일이 없습니다: ${candidate}`);
    return errors;
  }

  const size = imageSize(candidate);
  if (size === null) {
    errors.push("PNG 또는 JPEG 이미지 크기를 확인할 수 없습니다");
  } else {
    const ratio = size.width / size.height;
    if (!(ratio >= 1.7 && ratio <= 1.9)) errors.push(`16:9 권장 범위를 벗어났습니다: ${size.width}x${size.height}`);
  }
  if (stat.size > MAX_BYTES) errors.push("이미지 크기가 2 MiB를 넘습니다");
  return errors;
}

function main(args: string[]): number {
  if (args.length !== 1) {
    console.error("usage: validate_thumbnail.ts <post.md>");
    return 2;
  }
  const errors = validate(args[0]);
  for (const error of errors) console.log(`ERROR: ${error}`);
  if (errors.length > 0) return 1;
  console.log(`OK: ${path.normalize(args[0])}`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
