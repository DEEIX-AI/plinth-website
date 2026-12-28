import overview from "../hi/01 थीम नमूना अवलोकन.md?raw";
import essay from "../hi/02 दीर्घ पठन निबंध.md?raw";
import json from "../hi/विनिर्देश और डेटा/theme-preview.json?raw";
import csv from "../hi/विनिर्देश और डेटा/contrast-matrix.csv?raw";
import fonts from "../hi/टाइपोग्राफी मार्गदर्शिका/फ़ॉन्ट संयोजन और लय.md?raw";
import checklist from "../hi/टाइपोग्राफी मार्गदर्शिका/रंग और डार्क मोड जांच सूची.md?raw";
import syntax from "../hi/कोड नमूने/सिंटैक्स प्रदर्शन.md?raw";
import themeLayersLightSvg from "../shared/theme-layers-light.svg?raw";
import themeLayersDarkSvg from "../shared/theme-layers-dark.svg?raw";
import type { SpecimenWorkspace } from "../index";

const ROOT = "/थीम नमूना संग्रह";

const workspace: SpecimenWorkspace = {
  wasmLocale: "en",
  root: ROOT,
  files: [
    { path: "01 थीम नमूना अवलोकन.md", content: overview },
    { path: "02 दीर्घ पठन निबंध.md", content: essay },
    { path: "विनिर्देश और डेटा/theme-preview.json", content: json },
    { path: "विनिर्देश और डेटा/contrast-matrix.csv", content: csv },
    { path: "टाइपोग्राफी मार्गदर्शिका/फ़ॉन्ट संयोजन और लय.md", content: fonts },
    { path: "टाइपोग्राफी मार्गदर्शिका/रंग और डार्क मोड जांच सूची.md", content: checklist },
    { path: "कोड नमूने/सिंटैक्स प्रदर्शन.md", content: syntax },
    { path: ".assets/theme-layers-light.svg", content: themeLayersLightSvg },
    { path: ".assets/theme-layers-dark.svg", content: themeLayersDarkSvg },
  ],
  scenes: {
    markdown: { path: `${ROOT}/01 थीम नमूना अवलोकन.md`, mode: "preview" },
    article: { path: `${ROOT}/02 दीर्घ पठन निबंध.md`, mode: "preview" },
    split: { path: `${ROOT}/01 थीम नमूना अवलोकन.md`, mode: "split" },
    source: { path: `${ROOT}/01 थीम नमूना अवलोकन.md`, mode: "source" },
    json: { path: `${ROOT}/विनिर्देश और डेटा/theme-preview.json`, mode: "" },
  },
};

export default workspace;
