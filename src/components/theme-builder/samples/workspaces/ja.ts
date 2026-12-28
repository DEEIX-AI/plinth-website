import overview from "../ja/01 テーマ見本一覧.md?raw";
import essay from "../ja/02 長文リーダー見本.md?raw";
import json from "../ja/設定とデータ/theme-preview.json?raw";
import csv from "../ja/設定とデータ/contrast-matrix.csv?raw";
import fonts from "../ja/組版ガイド/フォントと和欧混植.md?raw";
import checklist from "../ja/組版ガイド/配色とダークモード確認表.md?raw";
import syntax from "../ja/コード見本/syntax-showcase.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/組版・テーマ見本";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 テーマ見本一覧.md", content: overview },
    { path: "02 長文リーダー見本.md", content: essay },
    { path: "設定とデータ/theme-preview.json", content: json },
    { path: "設定とデータ/contrast-matrix.csv", content: csv },
    { path: "組版ガイド/フォントと和欧混植.md", content: fonts },
    { path: "組版ガイド/配色とダークモード確認表.md", content: checklist },
    { path: "コード見本/syntax-showcase.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 テーマ見本一覧.md`, mode: "preview" },
    article: { path: `${ROOT}/02 長文リーダー見本.md`, mode: "preview" },
    split: { path: `${ROOT}/01 テーマ見本一覧.md`, mode: "split" },
    source: { path: `${ROOT}/01 テーマ見本一覧.md`, mode: "source" },
    json: { path: `${ROOT}/設定とデータ/theme-preview.json`, mode: "" },
  },
};

export default workspace;
