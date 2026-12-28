import overview from "../pt-BR/01 Visão geral da amostra de tema.md?raw";
import essay from "../pt-BR/02 Ensaio de leitura longa.md?raw";
import json from "../pt-BR/Especificações e dados/theme-preview.json?raw";
import csv from "../pt-BR/Especificações e dados/contrast-matrix.csv?raw";
import fonts from "../pt-BR/Guias de tipografia/Combinação de fontes e ritmo.md?raw";
import checklist from "../pt-BR/Guias de tipografia/Checklist de cores e modo escuro.md?raw";
import syntax from "../pt-BR/Exemplos de código/Vitrine de sintaxe.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Amostra de Tema";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Visão geral da amostra de tema.md", content: overview },
    { path: "02 Ensaio de leitura longa.md", content: essay },
    { path: "Especificações e dados/theme-preview.json", content: json },
    { path: "Especificações e dados/contrast-matrix.csv", content: csv },
    { path: "Guias de tipografia/Combinação de fontes e ritmo.md", content: fonts },
    { path: "Guias de tipografia/Checklist de cores e modo escuro.md", content: checklist },
    { path: "Exemplos de código/Vitrine de sintaxe.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Visão geral da amostra de tema.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Ensaio de leitura longa.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Visão geral da amostra de tema.md`, mode: "split" },
    source: { path: `${ROOT}/01 Visão geral da amostra de tema.md`, mode: "source" },
    json: { path: `${ROOT}/Especificações e dados/theme-preview.json`, mode: "" },
  },
};

export default workspace;
