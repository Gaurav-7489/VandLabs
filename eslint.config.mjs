import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "tests/e2e/**"] },
  {
    rules: {
      // R3F uses intrinsic three.js props (args, attach, etc.)
      "react/no-unknown-property": "off",
    },
  },
  {
    // Three.js scenes mutate GPU-side objects (cameras, buffers, instances) inside useFrame by
    // design; the React Compiler immutability rule does not model this imperative render loop.
    files: ["components/three/**/*.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
];
export default config;
