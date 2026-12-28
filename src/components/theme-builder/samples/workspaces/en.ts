import overview from "../en/01 Theme Specimen Overview.md?raw";
import essay from "../en/02 Long-Form Reading Essay.md?raw";
import json from "../en/Specs & Data/theme-preview.json?raw";
import csv from "../en/Specs & Data/contrast-matrix.csv?raw";
import fonts from "../en/Typography Guides/Font Pairing & Rhythm.md?raw";
import checklist from "../en/Typography Guides/Color & Dark Mode Checklist.md?raw";
import syntax from "../en/Code Samples/Syntax Showcase.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/Theme Specimen";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 Theme Specimen Overview.md", content: overview },
    { path: "02 Long-Form Reading Essay.md", content: essay },
    { path: "Specs & Data/theme-preview.json", content: json },
    { path: "Specs & Data/contrast-matrix.csv", content: csv },
    { path: "Typography Guides/Font Pairing & Rhythm.md", content: fonts },
    { path: "Typography Guides/Color & Dark Mode Checklist.md", content: checklist },
    { path: "Code Samples/Syntax Showcase.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 Theme Specimen Overview.md`, mode: "preview" },
    article: { path: `${ROOT}/02 Long-Form Reading Essay.md`, mode: "preview" },
    split: { path: `${ROOT}/01 Theme Specimen Overview.md`, mode: "split" },
    source: { path: `${ROOT}/01 Theme Specimen Overview.md`, mode: "source" },
    json: { path: `${ROOT}/Specs & Data/theme-preview.json`, mode: "" },
  },
};

export default workspace;
