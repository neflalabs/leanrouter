// @monaco-editor/react does not use a monaco-editor package from node_modules: its
// loader fetches Monaco from jsdelivr at a version hardcoded in @monaco-editor/loader.
// Pin that copy here (monaco-editor is intentionally NOT a dependency — it was ~106 MB
// of install weight for a CDN-served asset) so a Monaco upgrade is a one-line change.
export const MONACO_VERSION = "0.57.0";
export const MONACO_VS_PATH = `https://cdn.jsdelivr.net/npm/monaco-editor@${MONACO_VERSION}/min/vs`;
