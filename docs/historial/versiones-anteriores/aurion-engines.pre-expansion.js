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
  function toCSV(rows){return (rows||[]).map(row=>(row||[]).map(x=>{const s=String(x??'');return /[",\n\r;]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;}).join(',')).join('\r\n');}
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
  function calculateContrast(hex1,hex2){
    const rgb=h=>{let s=String(h).replace('#','');if(s.length===3)s=s.split('').map(x=>x+x).join('');if(!/^[0-9a-f]{6}$/i.test(s))return null;return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);};
    const a=rgb(hex1),b=rgb(hex2);if(!a||!b)return null;const lum=x=>.2126*x[0]+.7152*x[1]+.0722*x[2];const [hi,lo]=[lum(a),lum(b)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05);
  }
  return {tokenizeMath,safeMath,parseCSV,toCSV,parseSearchQuery,searchRecords,validateRelation,calculateContrast};
});
