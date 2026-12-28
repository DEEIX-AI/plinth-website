import overview from "../zh-TW/01 主題試樣總覽.md?raw";
import essay from "../zh-TW/02 長文閱讀試樣.md?raw";
import json from "../zh-TW/設定與資料/theme-preview.json?raw";
import csv from "../zh-TW/設定與資料/contrast-matrix.csv?raw";
import fonts from "../zh-TW/排版指南/字體與中西文混排.md?raw";
import checklist from "../zh-TW/排版指南/配色與深色模式檢查清單.md?raw";
import syntax from "../zh-TW/程式碼試樣/syntax-showcase.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/排版與主題試樣庫";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 主題試樣總覽.md", content: overview },
    { path: "02 長文閱讀試樣.md", content: essay },
    { path: "設定與資料/theme-preview.json", content: json },
    { path: "設定與資料/contrast-matrix.csv", content: csv },
    { path: "排版指南/字體與中西文混排.md", content: fonts },
    { path: "排版指南/配色與深色模式檢查清單.md", content: checklist },
    { path: "程式碼試樣/syntax-showcase.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 主題試樣總覽.md`, mode: "preview" },
    article: { path: `${ROOT}/02 長文閱讀試樣.md`, mode: "preview" },
    split: { path: `${ROOT}/01 主題試樣總覽.md`, mode: "split" },
    source: { path: `${ROOT}/01 主題試樣總覽.md`, mode: "source" },
    json: { path: `${ROOT}/設定與資料/theme-preview.json`, mode: "" },
  },
};

export default workspace;
