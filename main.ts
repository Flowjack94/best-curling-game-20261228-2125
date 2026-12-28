// Hands the game in: copies game/ + screenshots/ to the output dir and writes dossier.json.
import {cpSync,mkdirSync,readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier} from './vendor/makefun-game.ts';
const root=dirname(fileURLToPath(import.meta.url));
const out=process.env.MAKEFUN_OUTPUT_DIR||'/output';
mkdirSync(out,{recursive:true});
cpSync(join(root,'game'),join(out,'game'),{recursive:true});
cpSync(join(root,'screenshots'),join(out,'screenshots'),{recursive:true});
const dossier=buildDossier(root,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:48*1024*1024,game_path_max_bytes:1000});
writeFileSync(join(out,'dossier.json'),dossier);
console.log('dossier bytes',dossier.length);
