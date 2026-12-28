/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard"],
  rules: {
    "at-rule-no-unknown": [
      true,
      {
        ignoreAtRules: [
          "theme",
          "utility",
          "variant",
          "custom-variant",
          "apply",
          "source",
          "reference",
          "plugin",
          "layer",
        ],
      },
    ],
    "import-notation": "string",
    "selector-class-pattern": null,
    "custom-property-pattern": null,
    "keyframes-name-pattern": null,
    "value-keyword-case": null,
    "no-empty-source": null,
  },
  overrides: [
    {
      files: ["src/features/surprise/stamp.css"],
      rules: {
        "no-descending-specificity": null,
      },
    },
  ],
};
