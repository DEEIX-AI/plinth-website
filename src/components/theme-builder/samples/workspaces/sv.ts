import overview from "../sv/01 Översikt för temaprov.md?raw";
import essay from "../sv/02 Essä för långläsning.md?raw";
import json from "../sv/Specifikationer och data/theme-preview.json?raw";
import csv from "../sv/Specifikationer och data/contrast-matrix.csv?raw";
import fonts from "../sv/Typografiguider/Teckensnittspar och rytm.md?raw";
import checklist from "../sv/Typografiguider/Checklista färg och mörkt läge.md?raw";
import syntax from "../sv/Kodexempel/Syntaxexempel.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Temaprov";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Översikt för temaprov.md", content: overview },
    { path: "02 Essä för långläsning.md", content: essay },
    { path: "Specifikationer och data/theme-preview.json", content: json },
    { path: "Specifikationer och data/contrast-matrix.csv", content: csv },
    { path: "Typografiguider/Teckensnittspar och rytm.md", content: fonts },
    { path: "Typografiguider/Checklista färg och mörkt läge.md", content: checklist },
    { path: "Kodexempel/Syntaxexempel.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Översikt för temaprov.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Essä för långläsning.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Översikt för temaprov.md`, mode: "split" },
    source: { path: `${ROOT}/01 Översikt för temaprov.md`, mode: "source" },
    json: { path: `${ROOT}/Specifikationer och data/theme-preview.json`, mode: "" },
  },
};

export default workspace;
