/* AURION Advanced Engines — funciones puras, sin eval ni ejecución de código importado. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.AurionEngines=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  function tokenizeMath(input){
    const src=String(input??'').replace(/π/g,'PI').replace(/√/g,'sqrt').trim();
    if(!src||src.length>500)throw new Error('La expresión debe contener entre 1 y 500 caracteres.');
    const tokens=[];let i=0;
    while(i<src.length){
      if(/\s/.test(src[i])){i++;continue;}
      const num=src.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i);
      if(num){tokens.push({t:'number',v:Number(num[0])});i+=num[0].length;continue;}
      const ident=src.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if(ident){tokens.push({t:'name',v:ident[0].toLowerCase()});i+=ident[0].length;if(tokens.length>250)throw new Error('La expresión supera el límite de complejidad.');continue;}
      if('+-*/^(),'.includes(src[i])){tokens.push({t:src[i],v:src[i]});i++;continue;}
      throw new Error(`Carácter no permitido: ${src[i]}`);
    }
    tokens.push({t:'eof'});return tokens;
  }
  function safeMath(expression,vars={}){
    const tokens=tokenizeMath(expression);let p=0;
    const constants={pi:Math.PI,e:Math.E};
    const functions={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,cbrt:Math.cbrt,sign:Math.sign,min:Math.min,max:Math.max,pow:Math.pow,hypot:Math.hypot,clamp:(x,a,b)=>Math.min(Math.max(x,a),b)};
    const values={...constants};for(const [k,v] of Object.entries(vars||{}))values[k.toLowerCase()]=Number(v);
    const peek=()=>tokens[p],take=t=>{if(peek().t!==t)throw new Error(`Se esperaba «${t}».`);return tokens[p++];};
    function expr(){let v=term();while(peek().t==='+'||peek().t==='-'){const op=tokens[p++].t,r=term();v=op==='+'?v+r:v-r;}return v;}
    function term(){let v=unary();while(peek().t==='*'||peek().t==='/'){const op=tokens[p++].t,r=unary();if(op==='/'&&r===0)throw new Error('División entre cero.');v=op==='*'?v*r:v/r;}return v;}
    function unary(){if(peek().t==='+'){p++;return unary();}if(peek().t==='-'){p++;return -unary();}return power();}
    function power(){let v=primary();if(peek().t==='^'){p++;const exponent=unary();if(Math.abs(exponent)>1000)throw new Error('El exponente supera el límite permitido.');v=Math.pow(v,exponent);}return v;}
    function primary(){const t=peek();if(t.t==='number'){p++;return t.v;}if(t.t==='('){p++;const v=expr();take(')');return v;}if(t.t==='name'){p++;const name=t.v;if(functions[name]){take('(');const args=[];if(peek().t!==')'){args.push(expr());while(peek().t===','){p++;args.push(expr());}}take(')');const arity={min:[1,8],max:[1,8],pow:[2,2],hypot:[1,8],clamp:[3,3]}[name]||[1,1];if(args.length<arity[0]||args.length>arity[1])throw new Error(`${name} requiere ${arity[0]===arity[1]?arity[0]:'entre '+arity[0]+' y '+arity[1]} argumento(s).`);if(name==='sqrt'&&args[0]<0)throw new Error('La raíz cuadrada no admite valores negativos.');if(name==='ln'&&args[0]<=0)throw new Error('El logaritmo natural requiere un valor positivo.');if(name==='log'&&args[0]<=0)throw new Error('El logaritmo requiere un valor positivo.');return functions[name](...args);}if(Object.prototype.hasOwnProperty.call(values,name))return values[name];throw new Error(`Variable o función desconocida: ${name}`);}throw new Error('Se esperaba un número, variable o paréntesis.');}
    const result=expr();if(peek().t!=='eof')throw new Error('Hay elementos sobrantes en la expresión.');if(!Number.isFinite(result))throw new Error('El resultado no es un número finito.');return result;
  }
  function parseCSV(text,delimiter){
    const src=String(text??'').replace(/^\uFEFF/,'');
    if(!delimiter){const first=src.split(/\r?\n/,1)[0]||'';delimiter=[',',';','\t'].map(d=>[d,(first.match(new RegExp(d==='\t'?'\\t':d===';'?';':',','g'))||[]).length]).sort((a,b)=>b[1]-a[1])[0][0];}
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<src.length;i++){const ch=src[i];if(quoted){if(ch==='"'&&src[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}else if(ch==='"')quoted=true;else if(ch===delimiter){row.push(cell);cell='';}else if(ch==='\n'){row.push(cell.replace(/\r$/,''));if(row.some(x=>x!==''))rows.push(row);row=[];cell='';}else cell+=ch;}
    if(quoted)throw new Error('CSV inválido: comilla sin cerrar.');row.push(cell.replace(/\r$/,''));if(row.some(x=>x!==''))rows.push(row);return rows;
  }
  function toCSV(rows){return (rows||[]).map(row=>(row||[]).map(x=>{let s=String(x??'');if(/^[=+@\t\r]/.test(s)||(/^-[^0-9.]/.test(s)))s="'"+s;return /[\",\n\r;]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;}).join(',')).join('\r\n');}
  function parseSearchQuery(query){
    const tokens=String(query||'').match(/"[^"]+"|\S+/g)||[];const groups=[[]];let negate=false,join='AND',filters=[];
    for(const raw of tokens){const up=raw.toUpperCase();if(up==='OR'){if(groups.at(-1).length)groups.push([]);join='OR';continue;}if(up==='AND')continue;if(up==='NOT'){negate=true;continue;}const t=raw.replace(/^"|"$/g,'');const fm=t.match(/^(type|status|book|tag|in|title|content|category|source|id|before|after|has):(.+)$/i);if(fm){filters.push({key:fm[1].toLowerCase(),value:fm[2].toLowerCase(),not:negate});negate=false;continue;}groups.at(-1).push({value:t.toLowerCase(),not:negate});negate=false;}
    return {groups:groups.filter(g=>g.length),filters,join};
  }
  function searchRecords(records,query){
    const q=parseSearchQuery(query);return (records||[]).filter(r=>{
      const text=String([r.title,r.name,r.content,r.description,r.tags,r.aliases,r.category,r.source,r.status,r.book,r.kind].flat().filter(Boolean).join(' ')).toLowerCase();
      const groupMatches=q.groups.map(g=>g.every(t=>t.not?!text.includes(t.value):text.includes(t.value)));
      const termsOk=!groupMatches.length|| (q.join==='OR'?groupMatches.some(Boolean):groupMatches.every(Boolean));
      if(!termsOk)return false;
      return q.filters.every(f=>{if(f.key==='has'){const ok=f.value==='source'?!!r.source:f.value==='tags'?!!(r.tags||r.aliases)?.length:f.value==='date'?!!(r.date||r.at||r.updatedAt):!!r[f.value];return f.not?!ok:ok;}if(f.key==='before'||f.key==='after'){const raw=r.date||r.at||r.updatedAt||'';const stamp=Date.parse(raw),target=Date.parse(f.value);const ok=Number.isFinite(stamp)&&Number.isFinite(target)&&(f.key==='before'?stamp<target:stamp>target);return f.not?!ok:ok;}const val=String(f.key==='type'?(r.type||r.kind||''):f.key==='in'?(r.book||r.source||''):r[f.key]||'').toLowerCase();const ok=val.includes(f.value);return f.not?!ok:ok;});
    });
  }
  function validateRelation(rel,existing=[]){
    const errors=[];if(!rel.from)errors.push('Falta el registro de origen.');if(!rel.to)errors.push('Falta el registro de destino.');if(rel.from&&rel.to&&rel.from===rel.to)errors.push('Una relación no puede conectarse consigo misma.');if(!rel.type)errors.push('Selecciona un tipo de relación.');if(!rel.label)errors.push('Añade una etiqueta semántica.');if(rel.from&&rel.to&&existing.some(x=>x.id!==rel.id&&x.from===rel.from&&x.to===rel.to&&x.type===rel.type&&!x.archived))errors.push('Ya existe una relación activa del mismo tipo entre esos registros.');return {valid:errors.length===0,errors};
  }
  function summarizeSeries(points){
    const rows=(points||[]).filter(p=>Number.isFinite(Number(p?.x))&&Number.isFinite(Number(p?.y))).map(p=>({x:Number(p.x),y:Number(p.y)})).sort((a,b)=>a.x-b.x);
    if(rows.length<2)throw new Error('Se necesitan al menos dos puntos válidos para resumir una serie.');
    const ys=rows.map(p=>p.y),sorted=[...ys].sort((a,b)=>a-b),n=ys.length,mean=ys.reduce((a,b)=>a+b,0)/n;
    const variance=ys.reduce((a,b)=>a+(b-mean)**2,0)/n;
    let integral=0,zeroCrossings=0;
    for(let i=1;i<rows.length;i++){
      const dx=rows[i].x-rows[i-1].x;
      if(dx<0)throw new Error('Los valores x deben ser crecientes.');
      integral+=(rows[i-1].y+rows[i].y)*dx/2;
      if((rows[i-1].y<0&&rows[i].y>0)||(rows[i-1].y>0&&rows[i].y<0))zeroCrossings++;
    }
    return {count:n,min:Math.min(...ys),max:Math.max(...ys),mean,median:n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2,variance,stdDev:Math.sqrt(variance),integral,zeroCrossings,first:rows[0],last:rows.at(-1)};
  }
  function analyzeRelations(nodes,relations){
    const ids=[...new Set((nodes||[]).map(n=>String(n.id)))],active=(relations||[]).filter(r=>!r.archived&&r.from&&r.to&&ids.includes(String(r.from))&&ids.includes(String(r.to)));
    const degree=new Map(ids.map(id=>[id,{id,in:0,out:0,total:0}])),adj=new Map(ids.map(id=>[id,new Set()]));
    for(const r of active){const a=String(r.from),b=String(r.to);degree.get(a).out++;degree.get(b).in++;degree.get(a).total++;degree.get(b).total++;adj.get(a).add(b);adj.get(b).add(a);}
    const isolated=ids.filter(id=>degree.get(id).total===0),visited=new Set(),components=[];
    for(const id of ids){if(visited.has(id))continue;const queue=[id],component=[];visited.add(id);while(queue.length){const cur=queue.shift();component.push(cur);for(const next of adj.get(cur)||[]){if(!visited.has(next)){visited.add(next);queue.push(next);}}}components.push(component);}
    const possible=ids.length>1?ids.length*(ids.length-1):0;
    const directedDensity=possible?active.length/possible:0;
    const top=[...degree.values()].sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id)).slice(0,10);
    return {nodeCount:ids.length,edgeCount:active.length,isolated,components,componentCount:components.length,directedDensity,top,degree:Object.fromEntries(degree)};
  }
  function validateCoordinates(lat,lon){
    const hasLat=lat!==''&&lat!==null&&lat!==undefined,hasLon=lon!==''&&lon!==null&&lon!==undefined;
    if(hasLat!==hasLon)return {valid:false,error:'Introduce latitud y longitud juntas, o deja ambas vacías.'};
    if(!hasLat)return {valid:true,located:false,lat:null,lon:null};
    const a=Number(lat),b=Number(lon);
    if(!Number.isFinite(a)||a < -90||a>90)return {valid:false,error:'La latitud debe estar entre −90 y 90.'};
    if(!Number.isFinite(b)||b < -180||b>180)return {valid:false,error:'La longitud debe estar entre −180 y 180.'};
    return {valid:true,located:true,lat:a,lon:b};
  }
  function validateGenealogyLink(existing,next){
    const links=(existing||[]).flatMap(x=>[[x.parent,x.person],[x.person,x.child]]).filter(([a,b])=>a&&b).map(([a,b])=>[String(a),String(b)]);
    const proposed=[[next?.parent,next?.person],[next?.person,next?.child]].filter(([a,b])=>a&&b).map(([a,b])=>[String(a),String(b)]);
    const errors=[],graph=new Map();
    const add=(a,b)=>{if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b);};
    const path=(start,target)=>{const seen=new Set(),stack=[start];while(stack.length){const cur=stack.pop();if(cur===target)return true;if(seen.has(cur))continue;seen.add(cur);for(const n of graph.get(cur)||[])stack.push(n);}return false;};
    for(const [a,b] of links)add(a,b);
    for(const [a,b] of proposed){if(a===b){errors.push(`El vínculo «${a}» no puede apuntar a sí mismo.`);continue;}if(path(b,a)){errors.push(`El vínculo ${a} → ${b} crearía un ciclo genealógico.`);continue;}if(graph.get(a)?.has(b)){errors.push(`El vínculo ${a} → ${b} ya existe.`);continue;}add(a,b);}
    if(!next?.person)errors.push('Debes indicar la persona o entidad central del vínculo.');
    return {valid:errors.length===0,errors,proposed};
  }
  function buildGenealogyForest(items){
    const nodes=new Set(),children=new Map(),indegree=new Map();
    for(const item of items||[]){for(const n of [item.parent,item.person,item.child])if(n)nodes.add(String(n));for(const [a,b] of [[item.parent,item.person],[item.person,item.child]])if(a&&b){const from=String(a),to=String(b);if(!children.has(from))children.set(from,new Set());children.get(from).add(to);indegree.set(to,(indegree.get(to)||0)+1);}}
    const roots=[...nodes].filter(n=>!indegree.has(n)),visited=new Set(),forest=[];
    const walk=(name,path=[])=>{if(path.includes(name))return {name,cycle:true,children:[]};if(visited.has(name))return {name,reference:true,children:[]};visited.add(name);return {name,children:[...(children.get(name)||[])].map(child=>walk(child,[...path,name]))};};
    for(const root of roots)forest.push(walk(root));
    const unresolved=[...nodes].filter(n=>!visited.has(n));for(const node of unresolved)forest.push(walk(node));
    return {roots:forest,nodeCount:nodes.size,edgeCount:[...children.values()].reduce((n,x)=>n+x.size,0),unresolved};
  }

  function evaluateClaim(claim,evidence=[]){
    const linked=(evidence||[]).filter(e=>e.claimId===claim?.id);
    const accepted=linked.filter(e=>e.review==='Verificada');
    const support=accepted.filter(e=>e.polarity==='Apoya').length;
    const contradict=accepted.filter(e=>e.polarity==='Contradice').length;
    const context=linked.filter(e=>e.polarity==='Contextualiza').length;
    let balance='Sin evidencia verificada';
    if(support>contradict)balance='Predominio de apoyo';
    else if(contradict>support)balance='Predominio de contradicción';
    else if(support&&contradict)balance='Evidencia mixta';
    return {linked:linked.length,verified:accepted.length,support,contradict,context,balance,coverage:linked.length?accepted.length/linked.length:0};
  }
  function validateAtlasRecord(record,existing=[]){
    const errors=[];
    if(!String(record?.name||'').trim())errors.push('El registro necesita un nombre.');
    const start=String(record?.periodStart||'').trim(),end=String(record?.periodEnd||'').trim();
    const parseYear=v=>{if(!v)return null;const m=v.match(/^(-?\d{1,7})(?:-\d{2}(?:-\d{2})?)?$/);return m?Number(m[1]):null;};
    const a=parseYear(start),b=parseYear(end);
    if(start&&a===null)errors.push('La fecha inicial debe usar año o fecha ISO.');
    if(end&&b===null)errors.push('La fecha final debe usar año o fecha ISO.');
    if(a!==null&&b!==null&&b<a)errors.push('El final del intervalo no puede preceder al inicio.');
    if(record?.parentId&&record.parentId===record.id)errors.push('Un registro no puede ser su propio contenedor.');
    if(record?.parentId&&!existing.some(x=>x.id===record.parentId))errors.push('El registro superior seleccionado ya no existe.');
    if(record?.parentId){let cursor=existing.find(x=>x.id===record.parentId),seen=new Set();while(cursor){if(cursor.id===record.id||seen.has(cursor.id)){errors.push('La jerarquía espacial crearía un ciclo.');break;}seen.add(cursor.id);cursor=existing.find(x=>x.id===cursor.parentId);}}
    return {valid:errors.length===0,errors,startYear:a,endYear:b};
  }
  function buildAtlasHierarchy(items=[]){
    const byId=new Map((items||[]).map(x=>[String(x.id),{...x,children:[]} ]));
    const roots=[],orphaned=[];
    for(const node of byId.values()){
      if(!node.parentId){roots.push(node);continue;}
      const parent=byId.get(String(node.parentId));
      if(parent&&parent.id!==node.id)parent.children.push(node);else orphaned.push(node);
    }
    const seen=new Set();const visit=n=>{if(seen.has(n.id))return;seen.add(n.id);n.children.forEach(visit);};roots.forEach(visit);
    for(const node of byId.values())if(!seen.has(node.id)&&!orphaned.includes(node))orphaned.push(node);
    return {roots,orphaned,count:byId.size};
  }
  function atlasPeriodOverlaps(item,from='',to=''){
    const year=v=>{if(!v)return null;const m=String(v).match(/^(-?\d{1,7})(?:-\d{2}(?:-\d{2})?)?$/);return m?Number(m[1]):null;};
    const start=year(item?.periodStart),end=year(item?.periodEnd),lo=year(from),hi=year(to);
    if(from&&lo===null||to&&hi===null)return false;
    if(lo!==null&&end!==null&&end<lo)return false;
    if(hi!==null&&start!==null&&start>hi)return false;
    return true;
  }
  function civilizationCompleteness(item){
    const fields=['region','language','languageFamily','writing','government','socialStructure','demography','culture','beliefs','economy','trade','lineages','cities','architecture','arts','gastronomy','technology','education','military','diplomacy','calendar','source'];
    const present=fields.filter(k=>String(item?.[k]||'').trim()).length;
    return {present,total:fields.length,percent:Math.round(present/fields.length*100),missing:fields.filter(k=>!String(item?.[k]||'').trim())};
  }
  function compareCivilizations(items=[]){
    const fields=['region','language','languageFamily','writing','government','socialStructure','demography','culture','beliefs','economy','trade','lineages','cities','architecture','arts','gastronomy','technology','education','military','diplomacy','calendar'];
    return fields.map(field=>({field,values:(items||[]).map(item=>({id:item.id,name:item.name,value:item[field]||'Sin documentar'}))}));
  }

  const SIMULATION_PRESETS={
    manual:{label:'Ecuación libre',category:'Matemáticas',equation:'sin(x) + a',a:1,b:0,c:0,d:0,xmin:0,xmax:6.283185307179586,steps:100,xUnit:'unidad arbitraria',yUnit:'unidad de salida',description:'Evalúa una función definida por el usuario con el analizador matemático seguro.'},
    linear:{label:'Modelo lineal',category:'Matemáticas',equation:'a*x+b',a:2,b:1,c:0,d:0,xmin:-5,xmax:5,steps:100,xUnit:'unidad de entrada',yUnit:'unidad de salida',description:'Relación lineal de referencia: pendiente y desplazamiento.'},
    harmonic:{label:'Oscilación armónica',category:'Física',equation:'a*cos(b*x+c)+d',a:1,b:2,c:0,d:0,xmin:0,xmax:12.566370614359172,steps:240,xUnit:'s',yUnit:'amplitud',description:'Representación armónica ideal. No incluye amortiguamiento ni fuerzas externas.'},
    exponential:{label:'Crecimiento exponencial',category:'Biología / Matemáticas',equation:'a*exp(b*x)+c',a:1,b:0.25,c:0,d:0,xmin:0,xmax:10,steps:160,xUnit:'unidad de tiempo',yUnit:'magnitud',description:'Crecimiento o decrecimiento exponencial ideal. No incorpora límites de recursos.'},
    logistic:{label:'Crecimiento logístico',category:'Biología',equation:'c/(1+a*exp(-b*x))',a:9,b:0.8,c:100,d:0,xmin:0,xmax:15,steps:180,xUnit:'unidad de tiempo',yUnit:'población relativa',description:'Curva logística con capacidad límite c y parámetros ajustables; no es una predicción demográfica.'},
    projectile:{label:'Trayectoria vertical ideal',category:'Física',equation:'a+b*x-(c*x^2)/2',a:0,b:20,c:9.8,d:0,xmin:0,xmax:4,steps:160,xUnit:'s',yUnit:'m (modelo ideal)',description:'Altura vertical ideal sin resistencia del aire; los valores dependen de los parámetros elegidos.'},
    cooling:{label:'Enfriamiento exponencial',category:'Física / Ambiente',equation:'a+(b-a)*exp(-c*x)',a:20,b:90,c:0.25,d:0,xmin:0,xmax:20,steps:160,xUnit:'unidad de tiempo',yUnit:'temperatura relativa',description:'Aproximación exponencial hacia una temperatura ambiente constante; no modela cambios de fase ni geometría.'},
    damped:{label:'Oscilación amortiguada',category:'Física',equation:'a*exp(-b*x)*cos(c*x)+d',a:1,b:0.12,c:2,d:0,xmin:0,xmax:20,steps:240,xUnit:'s',yUnit:'amplitud',description:'Oscilación armónica con envolvente exponencial de amortiguamiento; no resuelve un sistema mecánico completo.'},
    radioactive:{label:'Desintegración exponencial ideal',category:'Física / Química',equation:'a*exp(-b*x)',a:100,b:0.08,c:0,d:0,xmin:0,xmax:30,steps:180,xUnit:'tiempo',yUnit:'cantidad relativa',description:'Modelo exponencial de disminución; el parámetro b representa una constante efectiva y no identifica un isótopo.'},
    uniform:{label:'Movimiento rectilíneo uniforme',category:'Física',equation:'a+b*x',a:0,b:5,c:0,d:0,xmin:0,xmax:20,steps:100,xUnit:'s',yUnit:'posición',description:'Posición lineal para velocidad constante en un modelo unidimensional ideal.'},
    quadratic:{label:'Movimiento uniformemente acelerado',category:'Física',equation:'a+b*x+(c*x^2)/2',a:0,b:0,c:2,d:0,xmin:0,xmax:10,steps:120,xUnit:'s',yUnit:'posición',description:'Posición bajo aceleración constante en una dimensión; no modela fuerzas variables.'},
    wave:{label:'Onda sinusoidal ideal',category:'Física',equation:'a*sin(b*x+c)+d',a:1,b:1,c:0,d:0,xmin:0,xmax:12.566370614359172,steps:240,xUnit:'distancia o tiempo',yUnit:'amplitud',description:'Perfil sinusoidal ideal para explorar amplitud, frecuencia angular y fase; no es un solucionador de ondas.'},
    interest:{label:'Crecimiento compuesto continuo',category:'Matemáticas / Economía',equation:'a*exp(b*x)',a:100,b:0.04,c:0,d:0,xmin:0,xmax:25,steps:100,xUnit:'periodos',yUnit:'valor relativo',description:'Crecimiento compuesto continuo ilustrativo; no constituye una proyección financiera.'}
  };
  function listSimulationPresets(){return Object.entries(SIMULATION_PRESETS).map(([id,value])=>({id,...value}));}
  function simulateModel(config={}){
    const presetId=SIMULATION_PRESETS[config.modelPreset]?config.modelPreset:'manual';
    const preset=SIMULATION_PRESETS[presetId];
    const equation=String(config.equation||preset.equation).trim();
    const xmin=Number(config.xmin??preset.xmin),xmax=Number(config.xmax??preset.xmax);
    const steps=Math.min(2000,Math.max(10,Math.floor(Number(config.steps??preset.steps)||preset.steps)));
    if(!Number.isFinite(xmin)||!Number.isFinite(xmax)||xmax<=xmin)throw new Error('El intervalo debe contener valores finitos y el final debe ser mayor que el inicio.');
    if(xmax-xmin>1e9)throw new Error('El intervalo supera el límite de exploración permitido.');
    const variables={x:0,a:Number(config.a??preset.a),b:Number(config.b??preset.b),c:Number(config.c??preset.c),d:Number(config.d??preset.d)};
    if(Object.values(variables).some(v=>!Number.isFinite(v)))throw new Error('Todos los parámetros deben ser números finitos.');
    const samples=[];
    for(let i=0;i<=steps;i++){
      const x=xmin+(xmax-xmin)*i/steps;
      try{const y=safeMath(equation,{...variables,x});if(Math.abs(y)<=1e15)samples.push({x,y});}catch{}
    }
    if(samples.length!==steps+1)throw new Error(`El modelo produjo ${samples.length} de ${steps+1} muestras válidas. Ajusta el intervalo o los parámetros para evitar valores fuera de dominio.`);
    return {preset:presetId,label:preset.label,category:String(config.category||preset.category),equation,xmin,xmax,steps:steps,samples,summary:summarizeSeries(samples),xUnit:String(config.xUnit||config.unit||preset.xUnit),yUnit:String(config.yUnit||preset.yUnit),description:String(config.description||preset.description),parameters:{a:variables.a,b:variables.b,c:variables.c,d:variables.d},modelLimits:'Modelo idealizado para exploración didáctica; no constituye medición ni predicción validada.'};
  }
  function evaluateEditorialQuality(records=[]){
    const rows=(records||[]).map(record=>{const text=String(record.content||'').trim(),paragraphs=text.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean),words=(text.match(/\b[\p{L}\p{N}]+\b/gu)||[]).length;const repeated=paragraphs.filter((p,i)=>paragraphs.indexOf(p)!==i);const issues=[];if(!text)issues.push({code:'EMPTY',severity:'high',message:'Contenido vacío o no indexado.'});else if(words<80)issues.push({code:'SHORT',severity:'medium',message:'Texto breve: revisar si el alcance está completo.'});if(repeated.length)issues.push({code:'REPEATED',severity:'high',message:`${repeated.length} párrafo(s) repetidos exactamente.`});if(!record.source&&!record.hasSources)issues.push({code:'SOURCE',severity:'low',message:'No se detectó una fuente vinculada en el índice.'});if(!record.status)issues.push({code:'STATUS',severity:'low',message:'No se encontró estado editorial.'});return {id:record.id,title:record.title||record.name||'Registro sin título',words,paragraphs:paragraphs.length,issues,score:Math.max(0,100-issues.reduce((n,x)=>n+(x.severity==='high'?30:x.severity==='medium'?12:5),0))};});return {checked:rows.length,clean:rows.filter(x=>!x.issues.length).length,issues:rows.reduce((n,x)=>n+x.issues.length,0),rows};
  }
  function normalizeTimelineRows(rows=[]){
    return (rows||[]).map((item,index)=>({...item,sequence:Number.isFinite(Number(item.sequence))?Number(item.sequence):index,periodLabel:String(item.periodLabel||item.period||item.date||'Periodo no precisado'),datePrecision:item.datePrecision||(/\b(?:\d{4}(?:-\d{2}){0,2}|-?\d{3,7}\s*(?:a\.?\s*C\.?|d\.?\s*C\.?))\b/i.test(String(item.periodLabel||item.period||item.date||''))?'calendar':'relative')})).sort((a,b)=>a.sequence-b.sequence);
  }
  function mediaCollectionStats(items=[]){
    const rows=items||[],byType={},byRights={pending:0,declared:0};for(const item of rows){const type=String(item.category||'other');byType[type]=(byType[type]||0)+1;const status=mediaLicenseStatus(item.license);byRights[status.requiresReview?'pending':'declared']++;}return {total:rows.length,byType,byRights,totalBytes:rows.reduce((sum,x)=>sum+Math.max(0,Number(x.size)||0),0)};
  }
  function mediaLicenseStatus(license){
    const value=String(license||'Pendiente de verificar').trim().toLowerCase();
    const approved=['creación propia','cc0','cc by','cc by-sa','dominio público','licencia comercial autorizada'];
    return {license:String(license||'Pendiente de verificar'),known:approved.includes(value),requiresReview:!approved.includes(value),note:approved.includes(value)?'Licencia declarada; conserva la prueba o referencia correspondiente.':'No publicar ni redistribuir hasta verificar los derechos.'};
  }

  function calculateContrast(hex1,hex2){
    const rgb=h=>{let s=String(h).replace('#','');if(s.length===3)s=s.split('').map(x=>x+x).join('');if(!/^[0-9a-f]{6}$/i.test(s))return null;return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);};
    const a=rgb(hex1),b=rgb(hex2);if(!a||!b)return null;const lum=x=>.2126*x[0]+.7152*x[1]+.0722*x[2];const [hi,lo]=[lum(a),lum(b)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05);
  }
  return {tokenizeMath,safeMath,parseCSV,toCSV,parseSearchQuery,searchRecords,validateRelation,calculateContrast,summarizeSeries,analyzeRelations,validateCoordinates,validateGenealogyLink,buildGenealogyForest,evaluateClaim,validateAtlasRecord,buildAtlasHierarchy,atlasPeriodOverlaps,civilizationCompleteness,compareCivilizations,listSimulationPresets,simulateModel,evaluateEditorialQuality,normalizeTimelineRows,mediaCollectionStats,mediaLicenseStatus};
});
