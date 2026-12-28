import overview from "../ko/01 테마 견본 개요.md?raw";
import essay from "../ko/02 장문 읽기 견본.md?raw";
import json from "../ko/설정 및 데이터/theme-preview.json?raw";
import csv from "../ko/설정 및 데이터/contrast-matrix.csv?raw";
import fonts from "../ko/조판 가이드/글꼴 조합과 한글 혼식.md?raw";
import checklist from "../ko/조판 가이드/배색과 다크 모드 점검표.md?raw";
import syntax from "../ko/코드 견본/syntax-showcase.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/조판·테마 견본";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 테마 견본 개요.md", content: overview },
    { path: "02 장문 읽기 견본.md", content: essay },
    { path: "설정 및 데이터/theme-preview.json", content: json },
    { path: "설정 및 데이터/contrast-matrix.csv", content: csv },
    { path: "조판 가이드/글꼴 조합과 한글 혼식.md", content: fonts },
    { path: "조판 가이드/배색과 다크 모드 점검표.md", content: checklist },
    { path: "코드 견본/syntax-showcase.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 테마 견본 개요.md`, mode: "preview" },
    article: { path: `${ROOT}/02 장문 읽기 견본.md`, mode: "preview" },
    split: { path: `${ROOT}/01 테마 견본 개요.md`, mode: "split" },
    source: { path: `${ROOT}/01 테마 견본 개요.md`, mode: "source" },
    json: { path: `${ROOT}/설정 및 데이터/theme-preview.json`, mode: "" },
  },
};

export default workspace;
