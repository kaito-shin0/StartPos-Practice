import React from "react";

/**
 * Tiny dependency-free syntax highlighter.
 * One combined regex per language → single pass over the source.
 */

interface Rule {
  re: RegExp;
  cls: string;
}

const CPP: Rule[] = [
  { re: /\/\/[^\n]*|\/\*[\s\S]*?\*\//, cls: "tok-com" },
  { re: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/, cls: "tok-str" },
  { re: /#[a-zA-Z]+|\$\w+/, cls: "tok-pp" },
  {
    re: /\b(?:auto|bool|break|case|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|extern|false|float|for|if|inline|int|long|mutable|namespace|new|nullptr|operator|private|protected|public|return|short|signed|sizeof|static|struct|switch|template|this|true|typedef|typename|union|unsigned|using|virtual|void|volatile|while)\b/,
    cls: "tok-kw",
  },
  { re: /\b(?:std::\w+|CC\w+|GJ\w+|PlayLayer|GameObject|Mod|fmt)\b/, cls: "tok-type" },
  { re: /\b\d[\d']*(?:\.\d+)?f?\b/, cls: "tok-num" },
];

const JSON: Rule[] = [
  { re: /"(?:\\.|[^"\\])*"(?=\s*:)/, cls: "tok-prop" },
  { re: /"(?:\\.|[^"\\])*"/, cls: "tok-str" },
  { re: /\b(?:true|false|null)\b/, cls: "tok-lit" },
  { re: /-?\d+(?:\.\d+)?/, cls: "tok-num" },
];

const CMAKE: Rule[] = [
  { re: /#[^\n]*/, cls: "tok-com" },
  { re: /"(?:\\.|[^"\\])*"/, cls: "tok-str" },
  { re: /\$\{[^}\n]*\}|\$ENV\{[^}\n]*\}/, cls: "tok-var" },
  { re: /\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\()/, cls: "tok-kw" },
  { re: /\b\d+(?:\.\d+)*\b/, cls: "tok-num" },
];

const MD: Rule[] = [
  { re: /```[\s\S]*?```/, cls: "tok-code" },
  { re: /`[^`\n]*`/, cls: "tok-code" },
  { re: /\*\*[^*\n]+\*\*/, cls: "tok-bold" },
  { re: /#{1,6}[^\n]*/, cls: "tok-head" },
  { re: /\[[^\]\n]*\]\([^)\n]*\)/, cls: "tok-link" },
  { re: /(?:^|\n)[ \t]*(?:[-*] |>)/, cls: "tok-bullet" },
];

const YAML: Rule[] = [
  { re: /#[^\n]*/, cls: "tok-com" },
  { re: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/, cls: "tok-str" },
  { re: /\b(?:true|false|null|yes|no|on|off)\b/, cls: "tok-lit" },
  { re: /(?<=^|\n)[ \t]*(?:- )?[A-Za-z0-9_-]+(?=\s*:)/, cls: "tok-prop" },
  { re: /\${{[^}\n]*}}/, cls: "tok-var" },
  { re: /\b\d+(?:\.\d+)?\b/, cls: "tok-num" },
];

const RULES: Record<string, Rule[]> = {
  cpp: CPP,
  json: JSON,
  cmake: CMAKE,
  md: MD,
  yaml: YAML,
};

const combinedCache = new Map<string, { re: RegExp; classes: string[] }>();

function getCombined(lang: string) {
  let c = combinedCache.get(lang);
  if (!c) {
    const rules = RULES[lang] ?? [];
    const src = rules.map((r) => `(${r.re.source})`).join("|");
    c = { re: new RegExp(src, "g"), classes: rules.map((r) => r.cls) };
    combinedCache.set(lang, c);
  }
  return c;
}

export function renderCode(code: string, lang: string): React.ReactNode {
  const { re, classes } = getCombined(lang);
  if (classes.length === 0) return code;

  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  re.lastIndex = 0;

  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) out.push(code.slice(last, m.index));
    let cls = "";
    for (let g = 1; g < m.length; g++) {
      if (m[g] !== undefined) {
        cls = classes[g - 1];
        break;
      }
    }
    out.push(
      <span key={key++} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function lineCount(code: string): number {
  return code.split("\n").length - (code.endsWith("\n") ? 1 : 0);
}
