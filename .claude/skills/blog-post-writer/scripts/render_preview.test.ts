import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const renderer = fileURLToPath(new URL("./render_preview.ts", import.meta.url));

function renderArticle(markdown: string): string {
  const directory = mkdtempSync(path.join(tmpdir(), "blog-preview-test-"));
  try {
    const input = path.join(directory, "post.md");
    const output = path.join(directory, "preview.html");
    writeFileSync(input, markdown);
    execFileSync(process.execPath, [renderer, input, output]);
    const article = readFileSync(output, "utf8").match(/<article>([\s\S]*?)<\/article>/);
    assert.ok(article, "미리보기 HTML 에 article 이 없다");
    return article[1];
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("번호가 붙은 항목은 순서 있는 목록으로 그린다", () => {
  assert.equal(
    renderArticle("1. **First**\n2. Second"),
    "<ol><li><strong>First</strong></li><li>Second</li></ol>",
  );
});

test("목록의 첫 번호를 유지하고, 새 목록은 번호를 다시 시작한다", () => {
  assert.equal(
    renderArticle("3. Third\n4. Fourth\n\n1. First"),
    "<ol start=\"3\"><li>Third</li><li>Fourth</li></ol>\n<ol><li>First</li></ol>",
  );
});

test("목록 앞뒤의 문단은 원래 순서대로 남는다", () => {
  assert.equal(
    renderArticle("Introduction\n1. First\n2. Second\nConclusion\nContinued"),
    "<p>Introduction</p>\n<ol><li>First</li><li>Second</li></ol>\n<p>Conclusion Continued</p>",
  );
});

test("붙어 있는 순서 있는 목록과 순서 없는 목록을 하나로 합치지 않는다", () => {
  assert.equal(
    renderArticle("- Dash\n* Asterisk\n1. First\n- Last"),
    "<ul><li>Dash</li><li>Asterisk</li></ul>\n<ol><li>First</li></ol>\n<ul><li>Last</li></ul>",
  );
});
