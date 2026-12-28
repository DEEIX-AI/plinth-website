import overview from "../de/01 Theme-Musterübersicht.md?raw";
import essay from "../de/02 Langtext-Lesemuster.md?raw";
import json from "../de/Spezifikationen & Daten/theme-preview.json?raw";
import csv from "../de/Spezifikationen & Daten/contrast-matrix.csv?raw";
import fonts from "../de/Typografie-Leitfäden/Schriftkombination & Rhythmus.md?raw";
import checklist from "../de/Typografie-Leitfäden/Farb- & Dunkelmodus-Checkliste.md?raw";
import syntax from "../de/Code-Beispiele/Syntax-Schaufenster.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Typografie-Muster";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Theme-Musterübersicht.md", content: overview },
    { path: "02 Langtext-Lesemuster.md", content: essay },
    { path: "Spezifikationen & Daten/theme-preview.json", content: json },
    { path: "Spezifikationen & Daten/contrast-matrix.csv", content: csv },
    { path: "Typografie-Leitfäden/Schriftkombination & Rhythmus.md", content: fonts },
    { path: "Typografie-Leitfäden/Farb- & Dunkelmodus-Checkliste.md", content: checklist },
    { path: "Code-Beispiele/Syntax-Schaufenster.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Theme-Musterübersicht.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Langtext-Lesemuster.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Theme-Musterübersicht.md`, mode: "split" },
    source: { path: `${ROOT}/01 Theme-Musterübersicht.md`, mode: "source" },
    json: { path: `${ROOT}/Spezifikationen & Daten/theme-preview.json`, mode: "" },
  },
};

export default workspace;
