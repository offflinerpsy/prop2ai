import { Setting } from './models/index.js';

const r = await Setting.findOne({ where: { key: 'REPLICATE_API_TOKEN' } });
console.log(r ? r.value : 'NOT FOUND');
