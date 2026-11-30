const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');

global.window=global;
const local=new Map();
global.localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
require('../data.js');
const core=require('../aurion-lote08.js');

test('Lote 08 conecta los tres departamentos, rutas y recursos locales',()=>{
 const html=read('index.html'),app=read('app.js'),sw=read('sw.js');
 for(const page of ['sound-studio','bilingual-center','publication-center']){assert.match(html,new RegExp(`data-page="${page}"`));assert.ok(app.includes(`'${page}'`));}
 assert.match(html,/aurion-lote08\.js/);assert.match(html,/aurion-lote08\.css/);
 assert.match(sw,/aurion-lote08\.js/);assert.match(sw,/aurion-lote08\.css/);
});

test('la estructura documental de origen conserva diez libros y cien capítulos',()=>{
 assert.equal(global.ARCHIVE_DATA.books.length,10);
 assert.equal(core.chapters().length,100);
 assert.equal(new Set(core.chapters().map(c=>c.id)).size,100);
});

test('la traducción exige capítulo válido, título y texto en inglés',()=>{
 const id=core.chapters()[0].id;
 assert.equal(core.validateTranslation({chapterId:id,titleEn:'',bodyEn:'Text'}).valid,false);
 assert.equal(core.validateTranslation({chapterId:id,titleEn:'Title',bodyEn:''}).valid,false);
 assert.equal(core.validateTranslation({chapterId:'unknown',titleEn:'Title',bodyEn:'Text'}).valid,false);
 assert.equal(core.validateTranslation({chapterId:id,titleEn:'Title',bodyEn:'English text',status:'approved'}).valid,true);
});

test('el hash de origen es reproducible y cambia cuando cambia el texto',()=>{
 const a=core.sourceHash('AURION / Chapter');
 assert.equal(a,core.sourceHash('AURION / Chapter'));
 assert.notEqual(a,core.sourceHash('AURION / Chapter changed'));
});

test('el estudio sonoro ofrece cuatro presets y mezcla por capas',()=>{
 const presets=core.soundscapePresetList();
 assert.equal(presets.length,4);
 for(const p of presets){assert.ok(p.tones.length>=4);assert.ok(p.filter>0);assert.ok(p.name);}
 assert.equal(core.getState().sound.layers.drone,true);
});

test('el módulo de publicación informa límites externos y no simula un despliegue',()=>{
 const audit=core.publicationAudit();
 assert.equal(audit.checks.length,11);
 assert.ok(audit.limitations.some(x=>/no publica por sí solo/i.test(x)));
 assert.ok(audit.limitations.some(x=>/Supabase/i.test(x)));
 assert.equal(audit.coverage.total,100);
});

test('traducciones y presets se guardan en un espacio local independiente',()=>{
 const js=read('aurion-lote08.js');
 assert.match(js,/aurion\.lote08\.workspace\.v1/);
 assert.match(js,/no alteran libros\/capítulos ni el canon/i);
 assert.match(js,/No se sube ni se comparte/);
 assert.match(js,/no despliega/i);
});

test('el service worker tiene una caché V2.5V reforzada y no duplica entradas del lote 08',()=>{
 const sw=read('sw.js');
 assert.match(sw,/aurion-archive-v275-spanish-ui-/);
 assert.equal((sw.match(/\.\/aurion-lote08\.js/g)||[]).length,1);
 assert.equal((sw.match(/\.\/aurion-lote08\.css/g)||[]).length,1);
});
