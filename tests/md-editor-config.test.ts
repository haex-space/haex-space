import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { MdPreview } from "md-editor-v3";
import "../app/lib/md-editor-config.ts";

const render = (modelValue: string) =>
  renderToString(createSSRApp({ render: () => h(MdPreview, { modelValue }) }));

/** The attributes and tags a browser would see; text content is escaped and does not match */
const ACTIVE_CONTENT = /<[^>]*\son\w+\s*=|<[^>]*\/on\w+\s*=|<(script|iframe|object|embed)\b|(href|src)="?javascript:/i;

const attacks: Record<string, string> = {
  "an event handler in an HTML block": '<img src=x onerror="alert(1)">',
  "an event handler in inline HTML": "text <img src=x onerror=alert(1)> text",
  "a frame": '<iframe src="https://example.invalid"></iframe>',
  "a script": "<script>alert(1)</script>",
  "a javascript link": '<a href="javascript:alert(1)">x</a>\n\n[x](javascript:alert(1))',
  "HTML in the language of a code block": '```a"><img/src=x/onerror=alert(1)>\ncode\n```',
  "entities in the language of a code block": "```a&quot;&gt;&lt;img/src=x/onerror=alert(1)&gt;\ncode\n```",
  "HTML in the language of a code block inside a list": '- x\n\n  ~~~a"><img/src=x/onerror=alert(1)>\n  code\n  ~~~',
};

for (const [name, markdown] of Object.entries(attacks)) {
  test(`${name} is neutralised`, async () => {
    assert.doesNotMatch(await render(markdown), ACTIVE_CONTENT);
  });
}

test("no element is produced whose text md-editor runs as a chart", async () => {
  const html = await render('```echarts\n(alert(1), {})\n```\n\n<div class="md-editor-echarts">alert(1)</div>');
  assert.doesNotMatch(html, /class="[^"]*md-editor-echarts/);
});

test("ordinary markdown keeps its formatting", async () => {
  const html = await render('**bold** ![alt](https://example.invalid/a.png)\n\n- [x] done\n\n```c++ [main.cpp]\nint a;\n```');
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<img src="https:\/\/example.invalid\/a.png"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /class="language-c\+\+"/);
  assert.match(await render("```ts [src/main (new).ts]\nx\n```"), /src\/main \(new\)\.ts/);
});
