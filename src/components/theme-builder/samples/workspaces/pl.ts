import overview from "../pl/01 Przegląd wzornika motywu.md?raw";
import essay from "../pl/02 Esej do długiego czytania.md?raw";
import json from "../pl/Specyfikacje i dane/theme-preview.json?raw";
import csv from "../pl/Specyfikacje i dane/contrast-matrix.csv?raw";
import fonts from "../pl/Poradniki typograficzne/Dobór krojów i rytm.md?raw";
import checklist from "../pl/Poradniki typograficzne/Lista kolorów i trybu ciemnego.md?raw";
import syntax from "../pl/Przykłady kodu/Przegląd składni.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Wzornik motywu";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Przegląd wzornika motywu.md", content: overview },
    { path: "02 Esej do długiego czytania.md", content: essay },
    { path: "Specyfikacje i dane/theme-preview.json", content: json },
    { path: "Specyfikacje i dane/contrast-matrix.csv", content: csv },
    { path: "Poradniki typograficzne/Dobór krojów i rytm.md", content: fonts },
    { path: "Poradniki typograficzne/Lista kolorów i trybu ciemnego.md", content: checklist },
    { path: "Przykłady kodu/Przegląd składni.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Przegląd wzornika motywu.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Esej do długiego czytania.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Przegląd wzornika motywu.md`, mode: "split" },
    source: { path: `${ROOT}/01 Przegląd wzornika motywu.md`, mode: "source" },
    json: { path: `${ROOT}/Specyfikacje i dane/theme-preview.json`, mode: "" },
  },
};

export default workspace;
