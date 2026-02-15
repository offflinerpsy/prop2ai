import { ReplicateModel } from './models/index.js';
const models = await ReplicateModel.findAll();
models.forEach(m => {
  console.log(JSON.stringify({
    id: m.id,
    name: m.name,
    modelId: m.modelId,
    version: m.version,
    isDefault: m.isDefault,
  }));
});
