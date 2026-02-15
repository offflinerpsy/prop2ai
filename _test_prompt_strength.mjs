// Test different prompt_strength values to find optimal structure preservation
import Replicate from 'replicate';
import { Setting } from './models/index.js';

const tokenSetting = await Setting.findOne({ where: { key: 'REPLICATE_API_TOKEN' } });
const replicate = new Replicate({ auth: tokenSetting.value });
const imageUrl = "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=70";
const prompt = "A modern style interior design of this room, keeping the same layout";

const strengths = [0.3, 0.5, 0.8];

for (const strength of strengths) {
  console.log(`\n=== Testing prompt_strength=${strength} ===`);
  try {
    const output = await replicate.run("adirik/interior-design:76604baddc85b1b4616e1c6475571571f0c085875619c1e1e44da64b42ef54a4", {
      input: {
        image: imageUrl,
        prompt: prompt,
        guidance_scale: 15,
        negative_prompt: "lowres, watermark, banner, logo, contactinfo, text, deformed, blurry, blur, out of focus, out of frame, surreal",
        prompt_strength: strength,
        num_inference_steps: 50
      }
    });
    
    // Handle FileOutput
    let url;
    if (output && typeof output === 'object' && typeof output.url === 'function') {
      url = output.url();
    } else if (Array.isArray(output)) {
      url = String(output[0]);
    } else {
      url = String(output);
    }
    console.log(`  prompt_strength=${strength} → ${url}`);
  } catch (err) {
    console.error(`  ERROR at strength=${strength}: ${err.message}`);
  }
}
