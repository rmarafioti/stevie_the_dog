// ESLint config: Next.js's core-web-vitals rules, plus a ban on raw HTML (CLAUDE.md → Security).
// Run with npm run lint.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const RAW_HTML_MESSAGE =
  'Raw HTML can run a script hidden in the text. Build elements instead (CLAUDE.md → "Never render CMS text as HTML").';

// Every way to set raw HTML: the React prop (in JSX or in a props object), and the DOM's own
// properties and method, written with a dot or in brackets.
const RAW_HTML_SELECTORS = [
  "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  "Property[key.name='dangerouslySetInnerHTML']",
  "Property[key.value='dangerouslySetInnerHTML']",
  "MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]",
  "MemberExpression[property.value=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RAW_HTML_SELECTORS.map((selector) => ({
          selector,
          message: RAW_HTML_MESSAGE,
        })),
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
