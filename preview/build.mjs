// node build.mjs: puts record.mjs into source.html so the preview is one file
import fs from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const record = fs.readFileSync(here('record.mjs'), 'utf8').replace(/^export /gm, '');
fs.writeFileSync(here('portfolio-preview.html'), fs.readFileSync(here('source.html'), 'utf8').replace('/*RECORD*/', () => record));
