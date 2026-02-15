import "dotenv/config";
import { sequelize, Setting } from "./models/index.js";
await sequelize.sync();
const t = await Setting.findOne({ where: { key: "REPLICATE_API_TOKEN" } });
const token = t.getDataValue("value");

const resp = await fetch(
  "https://api.replicate.com/v1/models/adirik/interior-design/versions/76604baddc85b1b4616e1c6475eca080da339c8875bd4996705440484a6eac38",
  { headers: { Authorization: "Bearer " + token } }
);
const data = await resp.json();
const schema = data.openapi_schema?.components?.schemas?.Input?.properties || {};

console.log("=== ALL INPUT PARAMETERS for adirik/interior-design ===\n");
for (const [k, v] of Object.entries(schema)) {
  const type = v.type || "N/A";
  const def = v.default !== undefined ? v.default : "none";
  const desc = v.description || "none";
  console.log(`PARAM: ${k}`);
  console.log(`  type: ${type}`);
  console.log(`  default: ${def}`);
  console.log(`  desc: ${desc}`);
  if (v.enum) console.log(`  enum: ${JSON.stringify(v.enum)}`);
  if (v.minimum !== undefined) console.log(`  min: ${v.minimum}`);
  if (v.maximum !== undefined) console.log(`  max: ${v.maximum}`);
  console.log("");
}

// Also check model description
const mResp = await fetch("https://api.replicate.com/v1/models/adirik/interior-design", {
  headers: { Authorization: "Bearer " + token },
});
const mData = await mResp.json();
console.log("=== MODEL DESCRIPTION ===");
console.log(mData.description);
console.log("\n=== DOES IT HAVE STRUCTURE/CONTROLNET? ===");
const allKeys = Object.keys(schema).join(", ");
const hasStructure = ["structure", "condition_scale", "controlnet", "depth", "canny", "hough", "control"].some(
  (w) => allKeys.toLowerCase().includes(w) || JSON.stringify(schema).toLowerCase().includes(w)
);
console.log("Keys:", allKeys);
console.log("Has structure/controlnet param:", hasStructure);

process.exit(0);
