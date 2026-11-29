export type CodeLang = "json" | "cpp" | "cmake" | "md" | "yaml" | "sh";

export interface ModFile {
  path: string;
  lang: CodeLang;
  blurb: string;
  content: string;
}

export interface ModBuildInfo {
  sizeBytes: number;
  sha256: string;
  abis: string[];
  toolchain: string;
  androidModsPath: string;
}

export interface ModHighlight {
  title: string;
  body: string;
  file: string;
}

export interface ModProject {
  id: string;
  name: string;
  version: string;
  developer: string;
  geode: string;
  gd: string;
  difficulty: "simple" | "advanced";
  description: string;
  tags: string[];
  filenameGeode: string;
  filenameSourceZip: string;
  geodeUrl: string;
  build: ModBuildInfo;
  highlights: ModHighlight[];
  files: ModFile[];
}
