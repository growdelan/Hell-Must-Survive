const fs=require('node:fs');const path=require('node:path');const {execFileSync}=require('node:child_process');const zlib=require('node:zlib');const assert=require('node:assert/strict');
const root=path.join(__dirname,'runs');
const results=[];
for(const dir of fs.readdirSync(root)){
 const folder=path.join(root,dir);if(!fs.existsSync(path.join(folder,'result.json')))continue;
 const raw=path.join(folder,'events.ndjson'),jsonl=path.join(folder,'events.jsonl'),compressed=path.join(folder,'events.jsonl.gz');
 if(fs.existsSync(raw))fs.renameSync(raw,jsonl);
 if(!fs.existsSync(jsonl)&&fs.existsSync(compressed))fs.writeFileSync(jsonl,zlib.gunzipSync(fs.readFileSync(compressed)));
 execFileSync(path.resolve('node_modules/.bin/tsx'),['tools/balance/analyze-run.ts',folder],{stdio:'pipe'});
 const result=JSON.parse(fs.readFileSync(path.join(folder,'result.json')));
 const summary=JSON.parse(fs.readFileSync(path.join(folder,'summary.json')));
 assert.deepEqual(summary.validation.errors,[]);assert.deepEqual(summary.synergies.errors,[]);
 const snapshots=fs.readFileSync(jsonl,'utf8').trim().split('\n').map(JSON.parse).filter(e=>e.type==='snapshot');
 const wards=snapshots.map(e=>e.payload.gate.soulWard);
 const phaseHp={};for(const s of snapshots)phaseHp[s.payload.phaseId]??={time:s.activeTimeMs,hp:s.payload.gate.hp};
 const counters=summary.synergies.counters;
 results.push({key:dir,...result.config,activeTimeMs:result.final.activeTimeMs,outcome:result.outcome.outcome,reason:result.outcome.reason,
  totalDamage:summary.synergies.totalDamage,synergyDamage:Object.values(counters).reduce((n,c)=>n+c.damage,0),
  counters,phaseHp,wardSamples:wards.length,positiveWardSamples:wards.filter(w=>w>0).length,
  initialBuild:result.initial.upgradeRanks,gateBuild:result.initial.gateFortifications.upgrades,sourceFingerprint:result.metadata.sourceFingerprint});
 fs.writeFileSync(compressed,zlib.gzipSync(fs.readFileSync(jsonl),{level:9}));fs.unlinkSync(jsonl);
}
for(const seed of [15701,15702,15703]){
 const a=results.find(r=>r.preset==='chains'&&r.mode==='alternative'&&r.seed===seed);
 const b=results.find(r=>r.preset==='feast'&&r.mode==='alternative'&&r.seed===seed);
 if(a&&b){assert.equal(a.activeTimeMs,b.activeTimeMs);assert.equal(a.totalDamage,b.totalDamage);assert.deepEqual(a.phaseHp,b.phaseHp);}
}
const pairs=[];
for(const on of results.filter(r=>r.mode==='on')){
 const off=results.find(r=>r.preset===on.preset&&r.seed===on.seed&&r.mode==='off');if(!off)continue;
 assert.deepEqual(on.initialBuild,off.initialBuild);assert.deepEqual(on.gateBuild,off.gateBuild);assert.equal(on.sourceFingerprint,off.sourceFingerprint);
 const share=100*on.synergyDamage/on.totalDamage;
 const alt=results.find(r=>r.preset===on.preset&&r.seed===on.seed&&r.mode==='alternative');
 pairs.push({preset:on.preset,seed:on.seed,onSeconds:on.activeTimeMs/1000,offSeconds:off.activeTimeMs/1000,
  survivalDeltaSeconds:(on.activeTimeMs-off.activeTimeMs)/1000,sharePercent:share,alarm:share>20,
  alternativeSeconds:alt === undefined ? undefined : alt.activeTimeMs/1000,wardPositiveFraction:on.positiveWardSamples/on.wardSamples,
  counters:on.counters});
}
if(!process.env.ALLOW_PARTIAL){assert.equal(results.length,31);assert.equal(pairs.length,11);}
fs.writeFileSync(path.join(__dirname,'qualification.json'),JSON.stringify({results,pairs},null,2));
const lines=['# Kontrolowane porównania M157','',
'Runy od 0 do naturalnego terminalnego wyniku, stały build, 4 legalne inwestycje we Wrota, 60 kroków/s, normalne HP/obrażenia. Pełna scena i fizyka; render pominięty dla przyspieszenia. Pełny run oznacza tu dotarcie do naturalnego końca, także porażki, nie wymuszone 20 minut ani zwycięstwo.','',
'| Build | Seed | ON (s) | OFF (s) | Różnica przeżycia (s) | Damage synergii | Alternatywa (s) |',
'| --- | --- | ---: | ---: | ---: | ---: | ---: |'];
for(const p of pairs)lines.push(`| ${p.preset} | ${p.seed} | ${p.onSeconds.toFixed(1)} | ${p.offSeconds.toFixed(1)} | ${p.survivalDeltaSeconds.toFixed(1)} | ${p.sharePercent.toFixed(2)}% | ${p.alternativeSeconds?.toFixed(1)??'—'} |`);
lines.push('','Szczegóły: qualification.json (proci, wardAdded, pierwsze aktywacje, odrzucenia, HP Wrót przy fazach), runs/*/summary.json i skompresowane events.jsonl.gz. Trace można rozpakować do events.jsonl i uruchomić npm run balance:analyze.','',
'Te pomiary izolują wpływ synergii przy z góry nadanym buildzie i nie oceniają losowania/progresji zbierania składników. Nadane rangi są legalnymi rangami, ale dostępne od początku próby. Obie wersje dostają identyczne wejścia: orbita przy Wrotach, bez reakcji na wynik walki. Brak ochrony HP, wskrzeszania, ręcznego zadawania obrażeń lub wymuszonej śmierci bossa.','',
'Ponieważ harness zatrzymuje przejście na ekran wyniku, dodatkowe zdarzenia gate-contribution z ekranu końca nie są emitowane. Końcowe liczniki fortyfikacji pozostają w snapshotcie; pełny ledger skutecznych trafień i HP/souls są uzgadniane przez analyzer. Współczynnik gateReconciliationError odnoszący się do nieobecnych zdarzeń końcowych nie jest używany jako pomiar synergii.','');
fs.writeFileSync(path.join(__dirname,'controlled-report.md'),lines.join('\n'));
console.log(JSON.stringify({runs:results.length,pairs:pairs.length,alarms:pairs.filter(p=>p.alarm)}));
