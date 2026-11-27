// Lecture ponctuelle de fiches recettes publiques HelloFresh (JSON-LD schema.org), dans le respect de robots.txt.
import zlib from "node:zlib";
const B="https://www.hellofresh.fr";
const UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 SanoRecettes/1.0";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const get=async u=>{const r=await fetch(u,{headers:{"User-Agent":UA,"Accept-Language":"fr-FR"}});return{st:r.status,t:await r.text()}};
const rob=(await get(B+"/robots.txt")).t;let dis=[],on=false;
for(const l of rob.split(/\r?\n/)){const m=l.match(/^\s*([\w-]+)\s*:\s*(.*)$/);if(!m)continue;const k=m[1].toLowerCase(),v=m[2].trim();if(k==="user-agent")on=v==="*";else if(on&&k==="disallow"&&v)dis.push(v)}
console.log("robots disallow:",JSON.stringify(dis));
const ok=p=>!dis.some(d=>{const re=new RegExp("^"+d.replace(/[.+?^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*"));return re.test(p)});
const FIX0=["poulet-label-rouge-sauce-echalote-and-puree-6a5de1586b1eaecd2e30de7b","soupe-de-poulet-label-rouge-au-cumin-and-epinards-6a352e0627757fc0a260056f","wok-leger-de-poulet-and-legumes-671680e6d68888376c8ce3d1","poulet-a-lorientale-and-houmous-64fb2dac71b62ce128342498","sheet-pan-dinde-poivrons-and-sauce-mojo-verde-69e9ee83b2918f341e7b1e51","ragout-du-poulet-au-miso-68120ee95917498f8bf2ea72","poelee-de-freekeh-au-saumon-and-herbes-64fb2df432e9107c6db888df","salade-de-lentilles-saumon-fume-et-roquette-67488ee5989edba91be33550","filet-de-poulet-frites-de-legumes-and-brocoli-68c182349f91a82a63bf1aee"].map(s=>"/recipes/"+s);const FIX=["cabillaud-en-papillote-and-brocoli-au-gomasio-5fd8d13ba20c1601f0013412","cabillaud-au-four-and-sauce-vierge-a-lorange-69de49b04af8f3547a643690","cabillaud-poele-and-sauce-soja-cebette-642aea012915d5bacd650860","korma-indien-de-cabillaud-and-cajou-662673d2cae59979d908e72b","cabillaud-and-piperade-64fb2cc771b62ce128341e5f","filet-de-lieu-and-dahl-de-lentilles-corail-65806401bd1df37bfc8685f4","lieu-noir-en-papillote-a-la-cantonaise-63987571ba4f8247e00306c1","lieu-noir-au-confit-doignon-and-poivrons-65006f8432e9107c6db8e295","tikka-masala-de-lieu-noir-64fb2dc9786cce2df0e0198e","salade-de-cabillaud-a-la-peruvienne-62fcd5ce909dfa3846031007","cabillaud-en-papillote-a-la-provencale-646cad1c0c1e02e39244a29d"].map(s=>"/recipes/"+s);
const LIST=[];
const want=/kefta|bulgogi|cabillaud|merlu|colin|lieu|boeuf|steak|bavette|haddock|eglefin|dorade|bar-/i;const bad=/porc|lardon|chorizo|jambon|bacon|saucisse/i;const found=[];
for(const p of LIST){if(!ok(p)){console.log("robots refuse",p);continue}const{st,t}=await get(B+p);console.log("liste",p,st);
 const all=[...new Set([...t.matchAll(/(?:https:\/\/www\.hellofresh\.fr)?(\/recipes\/[a-z0-9-]+-[0-9a-f]{24})/g)].map(m=>m[1]))];console.log(" liens",all.length);for(const u of all){if(want.test(u)&&!bad.test(u)&&!found.includes(u))found.push(u)}await sleep(1200)}
console.log("candidats:",JSON.stringify(found));
const out=[];
for(const p of [...FIX,...found.slice(0,22)]){if(!ok(p)){console.log("robots refuse",p);continue}
 try{const{st,t}=await get(B+p);let rec=null;
  for(const m of t.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)){try{const j=JSON.parse(m[1]);const a=[].concat(j["@graph"]||j);for(const x of a)if(x&&(x["@type"]==="Recipe"||[].concat(x["@type"]).includes("Recipe")))rec=x}catch(e){}}
  const og=(t.match(/property="og:image"\s+content="([^"]+)"/)||[])[1]||null;
  const tags=[...new Set([...t.matchAll(/(Riche en protéines|Calorie Smart|Le plein de légumes|Épicé|Rapide)/g)].map(x=>x[1]))];
  const nonInc=(t.match(/Non inclus dans la livraison([\s\S]{0,3000}?)Valeurs nutritionnelles/)||[])[1]||"";
  const kc=rec&&parseFloat((rec.nutrition||{}).calories||"0");const keep=rec&&kc<=700&&!bad.test(JSON.stringify(rec.recipeIngredient||[]));console.log(" garde",keep,kc,rec&&rec.name);if(keep)out.push({p,st,og,tags,nonInc:nonInc.replace(/<[^>]+>/g," ").replace(/\s+/g," ").slice(0,600),rec});console.log("fiche",p,st,!!rec)}catch(e){console.log("erreur",p,String(e))}
 await sleep(1500)}
const z=zlib.gzipSync(Buffer.from(JSON.stringify(out))).toString("base64");
console.log("BEGIN_B64");for(let i=0;i<z.length;i+=4000)console.log(z.slice(i,i+4000));console.log("END_B64");
