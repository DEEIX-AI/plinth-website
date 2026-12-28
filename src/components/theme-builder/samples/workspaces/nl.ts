import overview from "../nl/01 Overzicht themavoorbeeld.md?raw";
import essay from "../nl/02 Essay voor lang lezen.md?raw";
import json from "../nl/Specificaties en data/theme-preview.json?raw";
import csv from "../nl/Specificaties en data/contrast-matrix.csv?raw";
import fonts from "../nl/Typografiegidsen/Lettertypecombinaties en ritme.md?raw";
import checklist from "../nl/Typografiegidsen/Checklist kleur en donkere modus.md?raw";
import syntax from "../nl/Codevoorbeelden/Syntaxvoorbeeld.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Themavoorbeeld";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Overzicht themavoorbeeld.md", content: overview },
    { path: "02 Essay voor lang lezen.md", content: essay },
    { path: "Specificaties en data/theme-preview.json", content: json },
    { path: "Specificaties en data/contrast-matrix.csv", content: csv },
    { path: "Typografiegidsen/Lettertypecombinaties en ritme.md", content: fonts },
    { path: "Typografiegidsen/Checklist kleur en donkere modus.md", content: checklist },
    { path: "Codevoorbeelden/Syntaxvoorbeeld.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Overzicht themavoorbeeld.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Essay voor lang lezen.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Overzicht themavoorbeeld.md`, mode: "split" },
    source: { path: `${ROOT}/01 Overzicht themavoorbeeld.md`, mode: "source" },
    json: { path: `${ROOT}/Specificaties en data/theme-preview.json`, mode: "" },
  },
};

export default workspace;
