// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import postcss from "postcss";
import tailwind3 from "tailwindcss";
import tailwind4 from "@tailwindcss/postcss";
import { expect, test } from "vitest";
import config from "../tailwind.config";

const nodeRequire = createRequire(import.meta.url);
const src = resolve(__dirname, "../src");
const styles = `${src}/styles`;

const classesOf = (css: string) => {
  const found = new Set<string>();
  postcss.parse(css).walkRules((rule) => {
    for (const m of rule.selector.matchAll(/\.((?:\\.|[\w-])+)/g)) found.add(m[1].replace(/\\(.)/g, "$1"));
  });
  return found;
};

// A class that Tailwind 3 generates but not Tailwind 4 is a component without its style on Tailwind 4 sites.
test("Tailwind 4 generates every class that Tailwind 3 does", async () => {
  const content = [`${src}/{blocs,components}/**/!(*.test|*.stories).tsx`, `${src}/*.ts`];
  const css3 = ["components", "utilities"].map((l) => `@tailwind ${l};`).join("")
    + readFileSync(`${styles}/base.css`, "utf8") + readFileSync(`${styles}/components.css`, "utf8").replace("@tailwind components;", "");
  const v3 = await postcss([tailwind3({ ...config, content })]).process(`@tailwind base;${css3}`, { from: undefined });

  const tw4 = nodeRequire.resolve("tailwindcss/index.css", { paths: [nodeRequire.resolve("@tailwindcss/postcss")] });
  const entry = `@import "${tw4}" source(none);@import "./tailwind4.css";`
    + `@source "../{blocs,components}/**/*.tsx";@source "../*.ts";`;
  const v4 = await postcss([tailwind4({ optimize: false })]).process(entry, { from: `${styles}/entry.css` });

  const have = classesOf(v4.css);
  // Words of the code that Tailwind 3 takes for classes; `transform` and `filter` do nothing alone in Tailwind 4.
  const ignored = ["!container", "table", "drop-shadow", "transform", "filter", "group"];
  expect([...classesOf(v3.css)].filter((c) => !have.has(c) && !ignored.includes(c))).toEqual([]);
});
