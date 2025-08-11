import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals"),
  ...compat.extends("next/typescript"), // Pastikan ini juga ada jika menggunakan TypeScript
  {
    rules: {
      // PERBAIKAN: Menonaktifkan aturan no-explicit-any
      "@typescript-eslint/no-explicit-any": "off",
      // PERBAIKAN: Menonaktifkan aturan no-unused-vars untuk variabel yang diabaikan
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          "argsIgnorePattern": "^_",
          "varsIgnorePattern": "^_",
          "caughtErrorsIgnorePattern": "^_"
        }
      ]
    }
  }
];

export default eslintConfig;