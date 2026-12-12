import { cp } from "node:fs/promises";
import { build, context } from "esbuild";

await cp("public", "dist", { recursive: true });
const serve = process.argv.includes("--serve");
const options = {
  entryPoints: ["src/main.jsx"],
  bundle: true,
  outfile: "dist/app.js",
  external: ["/assets/*"],
  minify: !serve,
  define: { "process.env.NODE_ENV": serve ? '"development"' : '"production"' },
};

if (serve) {
  const app = await context(options);
  await app.watch();
  await app.serve({ servedir: "dist", host: "127.0.0.1", port: 8080 });
  console.log("Archivo Pines en http://127.0.0.1:8080");
} else {
  await build(options);
}
