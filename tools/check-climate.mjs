// Compare la tendance des nuits de la NASA aux thermomètres GHCN-Daily de six villes du Bénin.
// Usage : node tools/check-climate.mjs <dossier des CSV GHCN>
import {readFileSync as R} from 'node:fs';import {trend,loadSeasons} from '../src/climate.js';const dir=process.argv[2];
const C={BN000005319:['Natitingou',10.32,1.38],BN000005344:['Cotonou',6.35,2.38],BN000065306:['Kandi',11.13,2.93],BN000065335:['Savè',8.03,2.47],BNM00065330:['Parakou',9.35,2.62],BNM00065338:['Bohicon',7.17,2.07]};
const f2=T=>T?[T.change,T.lo,T.hi].map(x=>x.toFixed(2)).join('/')+(T.clear?' net':' flou'):'-';
await Promise.all(Object.entries(C).map(async([id,[name,lat,lon]])=>{const text=R(`${dir}/${id}.csv`,'utf8'),i=text.split('\n')[0].replace(/"/g,'').split(',').indexOf('TMIN'),Y={1:{},6:{},8:{},11:{}};
const l2=text.split('\n').slice(1).map(l=>l.match(/"[^"]*"|(?<=,)(?=,)|(?<=,)$/g)?.map(x=>x.replace(/"/g,'').trim()));
for(const r of l2){if(!r||!r[i])continue;const [y,m]=r[1].split('-');if(Y[+m])(Y[+m][y]??=[]).push(+r[i])}
const out=[];for(const m of [1,6,8,11]){const S=await loadSeasons({lat,lon,month:m,day:15});for(const from of[1981,1995]){const ys=Object.keys(Y[m]).filter(y=>y>=from&&Y[m][y].length>=12&&S.some(s=>s.year==y)).map(Number),a=ys.map(y=>{const v=Y[m][y];return v.reduce((s,x)=>s+x)/v.length/10});out.push(`${name} mois ${m} dès ${from} n=${ys.length} station ${f2(trend(ys,a))} | NASA ${f2(trend(ys,ys.map(y=>S.find(s=>s.year===y).night)))}`)}}console.log(out.join('\n'))}));
