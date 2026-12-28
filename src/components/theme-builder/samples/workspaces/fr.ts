import overview from "../fr/01 Aperçu du spécimen de thème.md?raw";
import essay from "../fr/02 Essai de lecture longue.md?raw";
import json from "../fr/Spécifications et données/theme-preview.json?raw";
import csv from "../fr/Spécifications et données/contrast-matrix.csv?raw";
import fonts from "../fr/Guides typographiques/Association de polices et rythme.md?raw";
import checklist from "../fr/Guides typographiques/Liste couleur et mode sombre.md?raw";
import syntax from "../fr/Exemples de code/Vitrine de syntaxe.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Spécimen de thème";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Aperçu du spécimen de thème.md", content: overview },
    { path: "02 Essai de lecture longue.md", content: essay },
    { path: "Spécifications et données/theme-preview.json", content: json },
    { path: "Spécifications et données/contrast-matrix.csv", content: csv },
    { path: "Guides typographiques/Association de polices et rythme.md", content: fonts },
    { path: "Guides typographiques/Liste couleur et mode sombre.md", content: checklist },
    { path: "Exemples de code/Vitrine de syntaxe.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Aperçu du spécimen de thème.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Essai de lecture longue.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Aperçu du spécimen de thème.md`, mode: "split" },
    source: { path: `${ROOT}/01 Aperçu du spécimen de thème.md`, mode: "source" },
    json: { path: `${ROOT}/Spécifications et données/theme-preview.json`, mode: "" },
  },
};

export default workspace;
