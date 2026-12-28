import overview from "../es/01 Resumen de muestra del tema.md?raw";
import essay from "../es/02 Ensayo de lectura larga.md?raw";
import json from "../es/Especificaciones y datos/theme-preview.json?raw";
import csv from "../es/Especificaciones y datos/contrast-matrix.csv?raw";
import fonts from "../es/Guías de tipografía/Combinación tipográfica y ritmo.md?raw";
import checklist from "../es/Guías de tipografía/Lista de color y modo oscuro.md?raw";
import syntax from "../es/Ejemplos de código/Muestra de sintaxis.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Muestras de Tema";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Resumen de muestra del tema.md", content: overview },
    { path: "02 Ensayo de lectura larga.md", content: essay },
    { path: "Especificaciones y datos/theme-preview.json", content: json },
    { path: "Especificaciones y datos/contrast-matrix.csv", content: csv },
    { path: "Guías de tipografía/Combinación tipográfica y ritmo.md", content: fonts },
    { path: "Guías de tipografía/Lista de color y modo oscuro.md", content: checklist },
    { path: "Ejemplos de código/Muestra de sintaxis.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Resumen de muestra del tema.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Ensayo de lectura larga.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Resumen de muestra del tema.md`, mode: "split" },
    source: { path: `${ROOT}/01 Resumen de muestra del tema.md`, mode: "source" },
    json: { path: `${ROOT}/Especificaciones y datos/theme-preview.json`, mode: "" },
  },
};

export default workspace;
