// 두 글의 차이를 `diff -u` 형식(앞뒤 3줄)으로 만든다. Node 에는 diff 를 만드는 내장 모듈이 없다.

const CONTEXT = 3;

/** a[aStart, aEnd) 를 b[bStart, bEnd) 로 바꾼다. 줄이 같으면 equal 이다. */
interface Change {
  equal: boolean;
  aStart: number;
  aEnd: number;
  bStart: number;
  bEnd: number;
}

interface Match {
  a: number;
  b: number;
  size: number;
}

/** 범위 안에서 가장 길게 이어지는 같은 줄을 찾는다. 길이가 같으면 앞의 것을 고른다. */
function longestMatch(a: string[], b: string[], range: Change): Match {
  const positions = new Map<string, number[]>();
  for (let j = range.bStart; j < range.bEnd; j++) {
    const found = positions.get(b[j]);
    if (found) found.push(j);
    else positions.set(b[j], [j]);
  }

  let best: Match = { a: range.aStart, b: range.bStart, size: 0 };
  let previous = new Map<number, number>(); // b 의 줄 번호 -> 그 줄에서 끝나는 일치 길이
  for (let i = range.aStart; i < range.aEnd; i++) {
    const current = new Map<number, number>();
    for (const j of positions.get(a[i]) ?? []) {
      const size = (previous.get(j - 1) ?? 0) + 1;
      current.set(j, size);
      if (size > best.size) best = { a: i - size + 1, b: j - size + 1, size };
    }
    previous = current;
  }
  return best;
}

function compare(a: string[], b: string[], range: Change): Change[] {
  if (range.aStart === range.aEnd && range.bStart === range.bEnd) return [];
  const { a: aMatch, b: bMatch, size } = longestMatch(a, b, range);
  if (size === 0) return [{ ...range, equal: false }];
  return [
    ...compare(a, b, { ...range, aEnd: aMatch, bEnd: bMatch }),
    { equal: true, aStart: aMatch, aEnd: aMatch + size, bStart: bMatch, bEnd: bMatch + size },
    ...compare(a, b, { ...range, aStart: aMatch + size, bStart: bMatch + size }),
  ];
}

/** 변경 앞뒤 3줄씩만 남기고, 변경 사이가 6줄보다 멀면 구간(@@)을 나눈다. */
function toHunks(changes: Change[]): Change[][] {
  const hunks: Change[][] = [];
  let hunk: Change[] = [];
  const last = changes.length - 1;
  changes.forEach((change, index) => {
    const size = change.aEnd - change.aStart;
    const between = index > 0 && index < last;
    if (!change.equal || (between && size <= CONTEXT * 2)) {
      hunk.push(change);
      return;
    }
    const kept = Math.min(size, CONTEXT);
    if (index > 0) {
      hunk.push({ ...change, aEnd: change.aStart + kept, bEnd: change.bStart + kept });
      hunks.push(hunk);
    }
    hunk = index < last ? [{ ...change, aStart: change.aEnd - kept, bStart: change.bEnd - kept }] : [];
  });
  if (hunk.length > 0) hunks.push(hunk);
  return hunks;
}

function formatRange(start: number, end: number): string {
  const size = end - start;
  if (size === 1) return `${start + 1}`;
  return `${size === 0 ? start : start + 1},${size}`;
}

/** 줄 끝에 줄바꿈이 든 줄 목록 둘을 받아 diff 전체를 돌려준다. 차이가 없으면 빈 문자열이다. */
export function unifiedDiff(a: string[], b: string[], fromFile: string, toFile: string): string {
  const changes = compare(a, b, { equal: false, aStart: 0, aEnd: a.length, bStart: 0, bEnd: b.length });
  const hunks = toHunks(changes);
  if (hunks.length === 0) return "";

  const out = [`--- ${fromFile}\n`, `+++ ${toFile}\n`];
  for (const hunk of hunks) {
    const first = hunk[0];
    const last = hunk[hunk.length - 1];
    out.push(`@@ -${formatRange(first.aStart, last.aEnd)} +${formatRange(first.bStart, last.bEnd)} @@\n`);
    for (const { equal, aStart, aEnd, bStart, bEnd } of hunk) {
      if (equal) {
        out.push(...a.slice(aStart, aEnd).map((line) => ` ${line}`));
      } else {
        out.push(...a.slice(aStart, aEnd).map((line) => `-${line}`));
        out.push(...b.slice(bStart, bEnd).map((line) => `+${line}`));
      }
    }
  }
  return out.join("");
}
