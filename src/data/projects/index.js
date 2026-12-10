// Lazy loaders for case-study project workspaces, keyed by workspace id.
// Each module's default export follows the shape documented in dsa2StringTransformProject.js.
export const PROJECT_LOADERS = {
  "dsa2-string-transform": () => import("./dsa2StringTransformProject.js"),
};
