#!/usr/bin/env node
// 글 하나를 fos-blog 형식 HTML 로 만들고, 사용자가 보는 Orca 탭에 띄운 뒤 Mermaid 렌더링을 확인한다.
//
// 사용법 (글을 쓴 워크트리 루트에서):
//   node .claude/skills/blog-post-writer/scripts/preview.ts <글.md> [출력.html]
//
// 출력 HTML 기본값: /private/tmp/fos-study-preview/<글 파일명>.html
// 같은 HTML 로 다시 실행하면 새 탭을 만들지 않고 기존 탭을 갱신한다.
//
// 왜 이렇게 하는가:
//   - 탭을 여는 일은 content-preview 의 show-preview.ts 가 맡는다. 설정 파일의 previewDriver 로
//     백엔드를 고르고, 탭이 사용자가 보는 워크트리에 열렸는지 대조한다. 그 판단을 여기서 다시 만들지 않는다.
//   - show-preview.ts 는 플러그인 설치 캐시($CLAUDE_CONFIG_DIR, 없으면 ~/.claude)에 있고 경로에 버전이 들어간다.
//     경로를 문서에 적으면 플러그인을 갱신할 때마다 틀리므로 여기서 가장 높은 버전을 찾는다.
//     SHOW_PREVIEW 로 직접 줄 수도 있다.
//   - Playwright 는 file:// 주소를 막고, 연 화면이 Orca 에 나타나지 않는다. 같은 탭을 browser-driver 로 확인한다.
//
// 종료 코드: 0 통과, 1 Mermaid 렌더링 실패나 인자 누락, 2 준비 오류.
// 부른 명령이 실패하면 그 명령의 종료 코드로 끝난다.
import { spawnSync, type StdioOptions } from "node:child_process";
import { accessSync, constants, globSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

// content-preview 는 플러그인마다 두는 폴더가 다르다.
const SHOW_PREVIEW_PATTERN = "plugins/cache/*/{nhn-dev,fos-skills}/*/{skills,export-only-skills}/content-preview/scripts/show-preview.ts";
const DIAGRAMS = "document.querySelectorAll('.mermaid')";

/** 종료 코드를 정해 스크립트를 끝내는 오류. 부른 명령이 이미 오류를 찍었으면 메시지를 비운다. */
class ExitError extends Error {
  readonly code: number;

  constructor(code: number, message = "") {
    super(message);
    this.code = code;
  }
}

function isFile(target: string): boolean {
  return statSync(target, { throwIfNoEntry: false })?.isFile() ?? false;
}

function isExecutable(target: string): boolean {
  try {
    accessSync(target, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function run(command: string, args: string[], stdio: StdioOptions, env = process.env): { code: number; stdout: string } {
  const done = spawnSync(command, args, { encoding: "utf8", stdio, env });
  return { code: done.status ?? 1, stdout: (done.stdout ?? "").trimEnd() };
}

/** 다른 Node 스크립트를 화면 출력을 그대로 보이며 실행한다. */
function runScript(script: string, args: string[]): void {
  const { code } = run(process.execPath, [script, ...args], "inherit");
  if (code !== 0) throw new ExitError(code);
}

/** 설치된 플러그인 가운데 버전이 가장 높은 show-preview.ts 를 찾는다. */
function findShowPreview(): string {
  const given = process.env.SHOW_PREVIEW;
  const configDir = process.env.CLAUDE_CONFIG_DIR || path.join(homedir(), ".claude");
  const installed = globSync(SHOW_PREVIEW_PATTERN, { cwd: configDir })
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((file) => path.join(configDir, file));
  const script = given || installed.at(-1);
  if (!script || !isFile(script)) throw new ExitError(2, "show-preview.ts 를 찾지 못했다. SHOW_PREVIEW 로 경로를 준다.");
  return script;
}

/** browser-driver 로 미리보기 탭 하나를 조작한다. */
class PreviewTab {
  private readonly driver: string;
  private readonly page: string;
  private readonly env: NodeJS.ProcessEnv;

  constructor(driver: string, page: string) {
    this.driver = driver;
    this.page = page;
    // show-preview.ts 가 탭을 연 백엔드와 같은 백엔드로 불러야 같은 탭을 찾는다.
    const backend = process.env.PREVIEW_BROWSER_DRIVER || this.configuredBackend();
    this.env = backend ? { ...process.env, BROWSER_DRIVER: backend } : process.env;
  }

  /** 탭에서 JavaScript 를 실행하고 결과를 돌려준다. */
  evaluate(expression: string): string {
    const { code, stdout } = run(this.driver, ["js", this.page, expression], ["inherit", "pipe", "inherit"], this.env);
    if (code !== 0) throw new ExitError(code);
    return stdout;
  }

  waitFor(expression: string, timeoutMs: number): boolean {
    return run(this.driver, ["waitjs", this.page, expression, String(timeoutMs)], "inherit", this.env).code === 0;
  }

  screenshot(file: string): boolean {
    return run(this.driver, ["shot", this.page, file], ["inherit", "ignore", "inherit"], this.env).code === 0;
  }

  private configuredBackend(): string {
    const config = run(this.driver, ["config-path"], ["inherit", "pipe", "ignore"]).stdout;
    try {
      return JSON.parse(readFileSync(config, "utf8")).previewDriver || "";
    } catch {
      return ""; // 설정 파일이 없으면 browser-driver 의 기본 백엔드를 쓴다
    }
  }
}

/** 따로 설치한 browser-driver 가 없으면 show-preview.ts 와 같은 플러그인에 든 것을 쓴다. */
function findBrowserDriver(showPreview: string): string {
  const candidates = [
    process.env.BROWSER_DRIVER_PATH || path.join(homedir(), ".claude/scripts/browser-driver"),
    path.resolve(path.dirname(showPreview), "../../../skills/browser/browser-driver/browser_driver.ts"),
  ];
  const driver = candidates.find(isExecutable);
  if (!driver) throw new ExitError(2, `browser-driver 가 없다: ${candidates.join(", ")}`);
  return driver;
}

function openTab(html: string): PreviewTab {
  const showPreview = findShowPreview();
  runScript(showPreview, [html]);
  const driver = findBrowserDriver(showPreview);
  const tabIdFile = `${html}.tabid`;
  if (!isFile(tabIdFile)) {
    throw new ExitError(2, "탭 id 가 없다. 기본 브라우저로 열렸으면 Mermaid 는 화면에서 직접 본다.");
  }
  return new PreviewTab(driver, readFileSync(tabIdFile, "utf8").trimEnd());
}

function checkMermaid(tab: PreviewTab, html: string): void {
  const count = tab.evaluate(`${DIAGRAMS}.length`);
  if (count === "0") {
    console.log("Mermaid: 없음");
    return;
  }
  if (!tab.waitFor(`document.querySelectorAll('.mermaid svg').length === ${DIAGRAMS}.length`, 10_000)) {
    throw new ExitError(1, `Mermaid: ${count} 개 중 일부가 10초 안에 SVG 로 그려지지 않았다.`);
  }
  const result = tab.evaluate(
    `JSON.stringify([...${DIAGRAMS}].map(m => ({svg: !!m.querySelector('svg'), syntaxError: /Syntax error/.test(m.textContent)})))`,
  );
  console.log(`Mermaid: ${result}`);

  const shot = `${html.replace(/\.html$/, "")}-mermaid.png`;
  tab.evaluate("document.querySelector('.mermaid').scrollIntoView({block: 'center'}), true");
  if (tab.screenshot(shot)) console.log(`스크린숏: ${shot}`);

  if (result.includes('"svg":false') || result.includes('"syntaxError":true')) throw new ExitError(1);
}

function main(args: string[]): void {
  const [post, output] = args;
  if (!post) throw new ExitError(1, "사용법: preview.ts <글.md> [출력.html]");
  if (!isFile(post)) throw new ExitError(2, `글이 없다: ${post}`);
  const html = output || `/private/tmp/fos-study-preview/${path.basename(post, ".md")}.html`;

  mkdirSync(path.dirname(html), { recursive: true });
  runScript(path.join(import.meta.dirname, "render_preview.ts"), [post, html]);
  console.log(`HTML: ${html}`);
  checkMermaid(openTab(html), html);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof ExitError)) throw error;
  if (error.message) console.error(error.message);
  process.exitCode = error.code;
}
