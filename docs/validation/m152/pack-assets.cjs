const sharp = require(process.env.SHARP_MODULE || 'sharp');
const fs = require('node:fs');
const path = require('node:path');
const sourceRoot = process.env.SYNERGY_SOURCE_ROOT;
if (!sourceRoot) throw new Error('Set SYNERGY_SOURCE_ROOT to the generated source directory');
const entries = [
 ["icons","ed4488ad-4889-40df-85fd-25f57d2d73b0",3,1,96,96],
 ['chains-ember','94a6c4d7-c7c3-4946-8090-07eb0985b4ba',6,1,64,32],
 ['chains-ignite','2c3a09f0-0a90-4f7a-bdb7-22fbed9ecd88',4,2,96,96],
 ['chains-trail','e7cad08f-616d-4bb8-86de-23470eca041f',4,3,96,96],
 ['feast-charge','77dc911a-bcf1-46b1-9c5d-0f8b24a9ea3d',4,2,96,96],
 ['feast-nodes','4fc3d680-ec97-4cfd-8400-17c49cc4610f',5,1,32,32],
 ['feast-pulse','a8ffd90a-e94e-478b-8741-afc21e55f6d3',4,3,384,384],
 ['feast-ward','c588842f-a7a3-453e-a72b-b0042c0371a4',4,2,256,256],
 ['spores-cocoon','a7374f89-fe01-4cb7-a388-345b5aed9e24',4,3,64,64],
 ['spores-dissolve','eb26128a-24eb-46f0-b72e-352a49647155',3,2,64,64],
 ['spores-larva','a857ad9f-509f-48f3-b1bb-c75acac08017',4,2,64,64],
 ['spores-burst','af4046d0-0fc3-494b-8708-54414b39ef6c',4,2,128,128],
];
(async () => {
 const manifest=[];
 for(const [name,id,cols,rows,w,h] of entries) {
  const source=path.join(sourceRoot,`exec-${id}.png`);
  const output=`public/assets/synergies/${name}.png`;
  await sharp(source).resize(cols*w,rows*h,{fit:'fill'}).png().toFile(output);
  const metadata=await sharp(output).metadata();
  if(!metadata.hasAlpha) throw new Error(`${name}: no alpha`);
  manifest.push({name,source:`exec-${id}.png`,generator:'OpenAI built-in imagegen',date:'2026-09-06',version:1,pivot:[0.5,0.5],cols,rows,frameWidth:w,frameHeight:h,frames:cols*rows,bytes:fs.statSync(output).size,rgbaBytes:cols*w*rows*h*4,processing:'Deterministic sheet resize preserving alpha; no recoloring or background removal',rights:'Generated for this project; service terms apply. No third-party stock imported.'});
 }
 fs.writeFileSync('public/assets/synergies/manifest.json',JSON.stringify(manifest,null,4)+'\n');
 console.log(manifest.map(m=>`${m.name}: ${m.bytes}`).join('\n'));
})();
