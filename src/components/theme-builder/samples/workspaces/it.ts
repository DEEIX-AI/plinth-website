import overview from "../it/01 Panoramica del campione di tema.md?raw";
import essay from "../it/02 Saggio di lettura estesa.md?raw";
import json from "../it/Specifiche e dati/theme-preview.json?raw";
import csv from "../it/Specifiche e dati/contrast-matrix.csv?raw";
import fonts from "../it/Guide tipografiche/Abbinamento font e ritmo.md?raw";
import checklist from "../it/Guide tipografiche/Lista controllo colori e tema scuro.md?raw";
import syntax from "../it/Esempi di codice/Vetrina di sintassi.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Campioni di tema";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Panoramica del campione di tema.md", content: overview },
    { path: "02 Saggio di lettura estesa.md", content: essay },
    { path: "Specifiche e dati/theme-preview.json", content: json },
    { path: "Specifiche e dati/contrast-matrix.csv", content: csv },
    { path: "Guide tipografiche/Abbinamento font e ritmo.md", content: fonts },
    { path: "Guide tipografiche/Lista controllo colori e tema scuro.md", content: checklist },
    { path: "Esempi di codice/Vetrina di sintassi.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Panoramica del campione di tema.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Saggio di lettura estesa.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Panoramica del campione di tema.md`, mode: "split" },
    source: { path: `${ROOT}/01 Panoramica del campione di tema.md`, mode: "source" },
    json: { path: `${ROOT}/Specifiche e dati/theme-preview.json`, mode: "" },
  },
};

export default workspace;
