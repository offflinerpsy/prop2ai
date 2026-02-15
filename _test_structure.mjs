import "dotenv/config";
import { writeFileSync } from "fs";

// Test with a room photo that has a clear window and staircase
// Using unsplash photo of a room with large window
const TEST_IMAGE_URL = "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=70";
// This is a modern living room with large windows and architectural features

const t0 = Date.now();

console.log("=== STRUCTURAL INTEGRITY TEST ===");
console.log("Goal: Check if window and room structure survive redesign\n");

// 1. Fetch the test image
console.log("1. Fetching room photo with windows...");
const fetchResp = await fetch("http://localhost:3000/api/fetch-image", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url: TEST_IMAGE_URL }),
});
const fetchData = await fetchResp.json();
console.log(`   OK: ${fetchData.mime}, ${Math.round(fetchData.size / 1024)}KB`);

// Save original for comparison
const origBase64 = fetchData.dataUri.split(",")[1];
writeFileSync("_test_original.jpg", Buffer.from(origBase64, "base64"));
console.log("   Saved: _test_original.jpg");

// 2. Run restage with prompt_strength 0.8 (default)
console.log("\n2. Generating with prompt_strength=0.8 (default)...");
const restageResp = await fetch("http://localhost:3000/api/restage", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    user_style: "Modern",
    image_data: fetchData.dataUri,
  }),
});
const restageData = await restageResp.json();
const sec = ((Date.now() - t0) / 1000).toFixed(1);

if (restageResp.ok) {
  console.log(`   SUCCESS in ${sec}s`);
  console.log(`   outputUrl: ${restageData.outputUrl}`);

  // Download the result
  const resultResp = await fetch(restageData.outputUrl);
  const resultBuf = Buffer.from(await resultResp.arrayBuffer());
  writeFileSync("_test_result_ps08.png", resultBuf);
  console.log(`   Saved: _test_result_ps08.png (${Math.round(resultBuf.length / 1024)}KB)`);
  console.log("\n=== NOW COMPARE: ===");
  console.log("   Original: _test_original.jpg");
  console.log("   Result:   _test_result_ps08.png");
  console.log("   Check: Are windows still there? Do walls match? Are doors in place?");
} else {
  console.log(`   FAILED (${restageResp.status}): ${restageData.error}`);
  console.log(`   Details: ${restageData.details}`);
}

process.exit(0);
