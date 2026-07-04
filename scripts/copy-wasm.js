const fs = require("fs");
const path = require("path");

const source = path.join(
  __dirname,
  "..",
  "node_modules",
  "sql.js",
  "dist",
  "sql-wasm.wasm",
);
const dest = path.join(__dirname, "..", "src", "assets", "sql-wasm.wasm");

fs.copyFileSync(source, dest);
console.log("sql-wasm.wasm copiado a src/assets/");
