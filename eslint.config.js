import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

const noComments = {
  meta: {
    type: "problem",
    docs: { description: "Disallow comments" },
    schema: [],
    messages: { noComment: "Comments are not allowed; make the code say it." },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: "noComment" });
        }
      },
    };
  },
};

const domGlobals = Object.keys(globals.browser);

export default tseslint.config(
  { ignores: ["dist", "node_modules", "playwright-report", "test-results", "brain"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ["**/*.{ts,js}"],
    plugins: { local: { rules: { "no-comments": noComments } } },
    languageOptions: { globals: { ...globals.node } },
    rules: {
      "local/no-comments": "error",
    },
  },
  {
    files: ["src/core/**/*.ts"],
    rules: {
      "no-restricted-globals": ["error", ...domGlobals],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "react",
                "react-dom",
                "vue",
                "svelte",
                "phaser",
                "pixi.js",
                "kaplay",
                "dom*",
                "lit*",
              ],
              message: "The core module must stay framework-free and DOM-free (ADR 0001).",
            },
          ],
        },
      ],
    },
  },
);
