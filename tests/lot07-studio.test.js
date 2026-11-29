const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const core=require('../aurion-lote07.js');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');

test('Lote 07 conecta tres departamentos y los recursos locales',()=>{
 const html=read('index.html'),app=read('app.js'),sw=read('sw.js');
 for(const page of ['genealogy-studio','protocol-studio']){assert.match(html,new RegExp(`data-page="${page}"`));assert.match(app,new RegExp(`'${page}'`));}
 assert.match(html,/data-page="academy-studio"/);assert.match(app,/'learning-academy':'academy-studio'/);
 assert.match(html,/aurion-lote07\.js/);assert.match(html,/aurion-lote07\.css/);
 assert.match(sw,/aurion-lote07\.js/);assert.match(sw,/aurion-lote07\.css/);
});

test('matriz de relaciones valida origen, destino y procedencia',()=>{
 const nodes=[{id:'a'},{id:'b'}];
 assert.equal(core.validateRelation({from:'a',to:'b',type:'Mentoría',source:'Capítulo 2'},nodes,[]).valid,true);
 assert.equal(core.validateRelation({from:'a',to:'a',type:'Mentoría',source:'Capítulo 2'},nodes,[]).valid,false);
 assert.equal(core.validateRelation({from:'a',to:'x',type:'Mentoría',source:'Capítulo 2'},nodes,[]).valid,false);
 assert.equal(core.validateRelation({from:'a',to:'b',type:'Mentoría',source:'Pendiente de fuente',status:'confirmed'},nodes,[]).valid,false);
});

test('matriz impide duplicar la misma relación tipificada',()=>{
 const nodes=[{id:'a'},{id:'b'}],existing=[{from:'a',to:'b',type:'Alianza'}];
 assert.equal(core.validateRelation({from:'a',to:'b',type:'Alianza',source:'Expediente'},nodes,existing).valid,false);
 assert.equal(core.validateRelation({from:'a',to:'b',type:'Rivalidad',source:'Expediente'},nodes,existing).valid,true);
});

test('Energy Protocol ofrece ocho desafíos con una respuesta verificable cada uno',()=>{
 assert.equal(core.challenges.length,8);
 for(const c of core.challenges){assert.equal(core.isChallengeCorrect(c.id,c.answer),true);assert.equal(core.isChallengeCorrect(c.id,(c.answer+1)%c.options.length),false);}
 assert.equal(core.isChallengeCorrect('unknown',0),false);
});

test('Academia incluye tutoriales accionables y logros derivados del progreso',()=>{
 assert.ok(core.tutorials.length>=6);
 for(const t of core.tutorials){assert.ok(t.steps.length>=3);assert.ok(t.title&&t.desc);}
});


test('la Academia unificada conserva diez rutas, seis tutoriales guiados y progreso local',()=>{
 assert.equal(core.moduleLessons.length,10);
 assert.equal(core.tutorials.length,6);
 const academy=core.render('academy-studio');
 assert.match(academy,/Diez rutas de aprendizaje/);
 assert.match(academy,/Biblioteca de tutoriales/);
 assert.match(academy,/Logros/);
 assert.match(academy,/data-l7-action=\"module-complete\"/);
});

test('la importación de personajes no crea vínculos por inferencia',()=>{
 const js=read('aurion-lote07.js');
 assert.match(js,/no crea relaciones/);
 assert.match(js,/no crea vínculos/);
 assert.match(js,/no completa relaciones por inferencia/);
});

test('las funciones de los tres espacios se describen como locales y separadas del canon',()=>{
 const js=read('aurion-lote07.js');
 assert.match(js,/no modifica el canon/);
 assert.match(js,/no añade reglas nuevas al sistema de poderes/);
 assert.match(js,/separado del canon/);
});
