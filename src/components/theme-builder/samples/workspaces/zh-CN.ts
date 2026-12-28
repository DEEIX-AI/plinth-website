import overview from "../zh-CN/01 主题试样总览.md?raw";
import essay from "../zh-CN/02 长文阅读试样.md?raw";
import json from "../zh-CN/配置与数据/theme-preview.json?raw";
import csv from "../zh-CN/配置与数据/contrast-matrix.csv?raw";
import fonts from "../zh-CN/排版指南/字体与中西文混排.md?raw";
import checklist from "../zh-CN/排版指南/配色与暗色模式检查清单.md?raw";
import syntax from "../zh-CN/代码试样/syntax-showcase.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/排版与主题试样库";

const workspace: SpecimenWorkspace = {
  wasmLocale: "zh-CN",
  root: ROOT,
  files: [
    { path: "01 主题试样总览.md", content: overview },
    { path: "02 长文阅读试样.md", content: essay },
    { path: "配置与数据/theme-preview.json", content: json },
    { path: "配置与数据/contrast-matrix.csv", content: csv },
    { path: "排版指南/字体与中西文混排.md", content: fonts },
    { path: "排版指南/配色与暗色模式检查清单.md", content: checklist },
    { path: "代码试样/syntax-showcase.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 主题试样总览.md`, mode: "preview" },
    article: { path: `${ROOT}/02 长文阅读试样.md`, mode: "preview" },
    split: { path: `${ROOT}/01 主题试样总览.md`, mode: "split" },
    source: { path: `${ROOT}/01 主题试样总览.md`, mode: "source" },
    json: { path: `${ROOT}/配置与数据/theme-preview.json`, mode: "" },
  },
};

export default workspace;
