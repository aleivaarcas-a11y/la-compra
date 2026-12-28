const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MOM={d:"Desayuno",c:"Comida",m:"Merienda",n:"Cena"}, R=Object.fromEntries(RECETAS.map(r=>[r.id,r]));
let E={nombres:["","",""],lista:{},propios:[],plan:null,fav:[],dias:3,moms:["c","n"],tel1:"",tel2:"",adr:""};
try{E={...E,...JSON.parse(localStorage.getItem("lacompra")||"{}")}}catch(e){}
function guarda(){try{localStorage.setItem("lacompra",JSON.stringify(E))}catch(e){} contador()}
// Los nombres llegan en el enlace (#A,B,C). No están en el código y no salen del móvil.
try{const h=decodeURIComponent(location.hash.slice(1)).split(",").map(x=>x.trim().slice(0,20));if(h.length===3&&h.every(Boolean)&&!E.nombres.some(Boolean)){E.nombres=h}}catch(e){}
const nom=i=>E.nombres[i]||["El mayor","El mediano","El pequeño"][i];
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if(!iOS){const l=document.createElement("link");l.rel="manifest";l.href="manifest.webmanifest";document.head.append(l)}
const h=new Date().getHours();
let vista="ideas", mom=h<11?"d":h<16?"c":h<19?"m":"n", idea=null, temp;
let airf=false, busca="";
const conAF=r=>r.af||r.a, dur=r=>r.min>=120?`${Math.round(r.min/60)} horas`:`${r.min} minutos`;
const de=m=>RECETAS.filter(r=>r.m.split(" ").includes(m)&&!r.x);
const lista=()=>{const q=norm(busca).trim();
  let l=RECETAS.filter(r=>(!airf||conAF(r))&&(q?q.split(/\s+/).every(w=>{const s=w.replace(/(es|s)$/,"");return norm(r.t+" "+r.i.map(([i])=>DESPENSA[i][0]).join(" ")).includes(s)}):r.m.split(" ").includes(mom)));
  return l.sort((a,b)=>E.fav.includes(b.id)-E.fav.includes(a.id))};
const htmlLista=()=>{const l=lista();return `<h2>${busca.trim()?`${l.length} ${l.length===1?"receta":"recetas"} con «${esc(busca.trim())}»`:`Todas las ideas de ${MOM[mom].toLowerCase()}`}</h2>`+(l.length?l.map(filaR).join(""):"<p>No hay ninguna. Prueba con un solo ingrediente, por ejemplo pollo.</p>")};
const azar=a=>a[Math.floor(Math.random()*a.length)];
const cant=(q,u)=>{if(!q)return"";const f=n=>String(Math.round(n*10)/10).replace(".",",");if(u==="g")return q>=1000?f(q/1000)+" kg":q+" g";if(u==="ml")return q>=1000?f(q/1000)+" l":q+" ml";if(u==="ud")return String(q);if(q===1&&u==="latas")return"1 lata";return q+" "+u};
function aviso(t){const a=$("#aviso");a.textContent=t;a.classList.add("v");clearTimeout(temp);temp=setTimeout(()=>a.classList.remove("v"),2600)}
function contador(){const n=Object.values(E.lista).filter(x=>!x.ok).length+E.propios.filter(x=>!x.ok).length;$("#n").textContent=n||""}
function anade(r){r.i.forEach(([id,q])=>{const x=E.lista[id];if(x&&!x.ok)x.q=(x.q||0)+(q||0);else E.lista[id]={q:q||0,ok:false}})}
function ir(v){vista=v;pinta();scrollTo(0,0)}
function pinta(){
  document.querySelectorAll("#nav button").forEach(b=>b.dataset.v===vista?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  $("#titulo").textContent={ideas:"¿Qué les hago hoy?",dias:"Menú de varios días",compra:"Lista de la compra",alergia:`¿Puede comerlo ${nom(0)===("El mayor")?"el mayor":nom(0)}?`}[vista];
  $("#vista").innerHTML=V[vista](); contador();
}
const filaR=r=>`<button class="fila" data-a="ver" data-id="${r.id}"><span class="e" aria-hidden="true">${r.e}</span><span>${r.t}<small>${dur(r)}${conAF(r)?" · Airfryer":""}${E.fav.includes(r.id)?" · Les gusta ⭐":""}</small></span></button>`;
const V={
ideas(){const l=de(mom).filter(r=>!airf||conAF(r));if(!idea||!l.includes(idea))idea=azar(l);
  return `<div class="momentos">${Object.entries(MOM).map(([k,t])=>`<button data-a="mom" data-id="${k}" aria-pressed="${k===mom}">${t}</button>`).join("")}</div>
  <button class="idea" data-a="ver" data-id="${idea.id}"><span class="e" aria-hidden="true">${idea.e}</span><strong>${idea.t}</strong>${dur(idea)}${conAF(idea)?", con airfryer":""}. Vale para los tres.<br><u>Ver cómo se hace</u></button>
  <button class="btn l" data-a="otra">Dame otra idea</button>
  <p class="nota">Ninguna receta lleva leche, huevo ni frutos secos.</p>
  <button class="btn b" data-a="airf" aria-pressed="${airf}">${airf?"✓ Solo con airfryer":"Ver solo recetas con airfryer"}</button>
  <label class="ajuste">¿Qué tienes en casa?<input id="busca" value="${esc(busca)}" placeholder="Por ejemplo, calabacín" autocomplete="off" enterkeyhint="search"></label>
  <div id="lista">${htmlLista()}</div>`},
dias(){return `<h2 style="margin-top:6px">¿Cuántos días?</h2><div class="num">${[1,2,3,4,5,6,7].map(n=>`<button data-a="ndias" data-id="${n}" aria-pressed="${n===E.dias}">${n}</button>`).join("")}</div>
  <h2>¿Qué comidas?</h2><div class="momentos">${Object.entries(MOM).map(([k,t])=>`<button data-a="momp" data-id="${k}" aria-pressed="${E.moms.includes(k)}">${t}</button>`).join("")}</div>
  <button class="btn${E.plan?" b":""}" data-a="plan">${E.plan?"Hacer otro menú":"Hazme el menú"}</button>
  ${E.plan?E.plan.map((d,i)=>`<h2>Día ${i+1}</h2>`+d.map((x,j)=>{const r=R[x[1]];return `<div class="item"><button data-a="ver" data-id="${r.id}"><span style="font-size:30px" aria-hidden="true">${r.e}</span><span class="t"><small>${MOM[x[0]]}</small><br>${r.t}</span></button><button class="mini" data-a="cambia" data-id="${i},${j}">Cambiar</button></div>`}).join("")).join("")+`<button class="btn l" data-a="pasa">Pasar todo a la compra</button>`:""}`},
compra(){const ids=Object.keys(E.lista).filter(i=>DESPENSA[i]);let s="";
  for(const [k,t] of Object.entries(SECCIONES)){const g=ids.filter(i=>DESPENSA[i][1]===k);if(g.length)s+=`<h2>${t}</h2>`+g.map(i=>{const d=DESPENSA[i],x=E.lista[i];return `<div class="item ${x.ok?"hecho":""}"><button data-a="marca" data-id="${i}" aria-pressed="${x.ok}" style="background:none!important;color:inherit"><span class="caja" aria-hidden="true">${x.ok?"✓":""}</span><span class="t">${d[0]}${x.q?`<br><small>${cant(x.q,d[2])}</small>`:""}${d[3]?` <span class="et">${x.ok?"Etiqueta leída":"Lee la etiqueta"}</span>`:""}</span></button><button class="mini" data-a="quita" data-id="${i}" aria-label="Quitar ${d[0]}">Quitar</button></div>`}).join("")}
  if(E.propios.length)s+=`<h2>Añadido por ti</h2>`+E.propios.map((x,i)=>`<div class="item ${x.ok?"hecho":""}"><button data-a="marcap" data-id="${i}" aria-pressed="${x.ok}" style="background:none!important;color:inherit"><span class="caja" aria-hidden="true">${x.ok?"✓":""}</span><span class="t">${esc(x.t)} ${x.v==="no"?`<span class="et">Prohibido para ${esc(nom(0))}</span>`:x.v==="fresco"?"":'<span class="et">Lee la etiqueta</span>'}</span></button><button class="mini" data-a="quitap" data-id="${i}" aria-label="Quitar ${esc(x.t)}">Quitar</button></div>`).join("");
  return `<form class="campo" data-f="propio"><input name="t" placeholder="Añadir algo más" aria-label="Añadir algo más" autocomplete="off" enterkeyhint="done"><button>Añadir</button></form>
  ${s||`<p style="margin:26px 0">La lista está vacía. Elige una idea o haz un menú de varios días y los ingredientes aparecerán aquí.</p><button class="btn" data-a="aideas">Ver ideas</button>`}
  ${s?`<button class="btn b" data-a="comparte">Enviar la lista</button><button class="btn b" data-a="vacia">Empezar una lista nueva</button><p class="nota">Las cantidades son para los tres niños.</p>`:""}`},
alergia(){return `<p>Escribe un alimento o copia los ingredientes de la etiqueta.</p>
  <form class="campo" data-f="puede"><input name="t" placeholder="Por ejemplo, roscón" aria-label="Alimento" autocomplete="off" enterkeyhint="search"><button>Mirar</button></form><div id="res" aria-live="polite"></div>
  <div class="regla"><b>La regla de siempre:</b> lee la etiqueta cada vez, aunque ya lo hayas comprado antes, porque las recetas cambian. Si no hay etiqueta, no se compra. Si dice «puede contener» o «trazas», no se compra. Si dudas, llama a sus padres.</div>
  <h2>Palabras que delatan</h2><dl>
  <dt>Leche</dt><dd>Suero de leche, lactosuero, caseína, caseinato, lactoalbúmina, mantequilla, nata, sólidos lácteos. «Sin lactosa» también es leche.</dd>
  <dt>Huevo</dt><dd>Albúmina, ovoalbúmina, lisozima (E-1105), clara, yema, ovoproducto, mayonesa.</dd>
  <dt>Frutos secos</dt><dd>Almendra, avellana, nuez, anacardo, pistacho, praliné, mazapán, pesto. Aquí se evitan también el cacahuete y los piñones.</dd></dl>
  <h2>Cambios fáciles en la cocina</h2><dl>${CAMBIOS.map(c=>`<dt>${c[0]}</dt><dd>${c[1]}</dd>`).join("")}</dl>
  <h2>Tiempos de la airfryer</h2><dl>${TIEMPOS.map(c=>`<dt>${c[0]}</dt><dd>${c[1]}</dd>`).join("")}</dl><p class="nota">Son orientativos. El pollo y la carne picada no pueden quedar rosas por dentro.</p>
  <h2>En la cocina y en la mesa</h2><ul>
  <li>Lava a fondo la cesta de la airfryer, sartenes, tablas y cubiertos antes de empezar. Nada de freír en aceite donde hubo huevo o leche.</li>
  <li>Haz primero la comida de ${esc(nom(0))} y guárdala tapada.</li>
  <li>Si los otros dos toman lácteos, dáselos aparte y lávales después las manos y la cara.</li></ul>
  <h2>Para que no se atraganten</h2><ul>
  <li>Uvas, cerezas y tomates cherry: sin hueso y en cuartos a lo largo.</li>
  <li>Manzana y zanahoria crudas: ralladas o cocidas.</li>
  <li>Salchichas: a lo largo y en trocitos, nunca en rodajas.</li>
  <li>Nada de palomitas, caramelos duros ni aceitunas enteras.</li>
  <li>Siempre sentados y contigo delante.</li></ul>
  <button class="btn b" data-a="ajustes">Nombres y teléfonos</button>`}
};
function hoja(html){const d=$("#hoja");d.innerHTML=`<div class="cerrar"><button class="mini" data-a="cierra">← Volver</button></div>`+html;if(!d.open)d.showModal();d.scrollTop=0}
function ver(id){const r=R[id],f=E.fav.includes(id);hoja(`<div class="grande" aria-hidden="true">${r.e}</div><h2>${r.t}</h2><p class="nota">${dur(r)}. Cantidades para los tres niños.</p>
 <h3>Qué necesitas</h3>${r.i.map(([i,q])=>{const d=DESPENSA[i];return `<p>${d[0]}${q?`, <b>${cant(q,d[2])}</b>`:""}${d[3]?`<br><span class="et">Lee la etiqueta</span> <span class="nota">${d[3]}</span>`:""}</p>`}).join("")}
 <button class="btn" data-a="alista" data-id="${id}">Añadir a la compra</button>
 <h3>Cómo se hace</h3><ol>${r.p.map(p=>`<li>${p}</li>`).join("")}</ol>
 ${r.a?`<h3>En la airfryer</h3><p>${r.a}</p>`:""}${conAF(r)?`<p class="regla">Lava antes la cesta y la rejilla. Si ahí se ha hecho queso, huevo o rebozados comprados, quedan restos. Los tiempos cambian de una airfryer a otra, así que mira antes de sacarlo.</p>`:""}
 <h3>Para cada uno</h3><dl>${r.n.map((t,i)=>`<dt>${esc(nom(i))}</dt><dd>${t}</dd>`).join("")}</dl>
 <button class="btn b" data-a="fav" data-id="${id}">${f?"⭐ Les gusta. Quitar":"Marcar que les gusta"}</button>`)}
const tel=t=>t.replace(/[^\d+]/g,"");
function emergencia(){const t=[E.tel1,E.tel2].filter(x=>tel(x));hoja(`<h2>Si le da una reacción</h2>
 <p><b>Ronchas, labios o cara hinchados, vómitos, tos, pitos al respirar, voz rara, o se queda flojo o muy pálido.</b></p>
 <a class="btn l" href="tel:112">Llamar al 112</a>
 <ol><li><b>Ponle la adrenalina</b> que tiene recetada, en el muslo, por fuera, como os han enseñado. Si respira mal, está flojo o tiene varios síntomas a la vez, no esperes.${E.adr?`<br><span class="et">Está en: ${esc(E.adr)}</span>`:""}</li>
 <li><b>Llama al 112</b> y di que es una anafilaxia.</li>
 <li><b>Túmbalo con las piernas en alto.</b> Si le cuesta respirar, sentado. Si vomita, de lado. Que no se levante ni ande.</li>
 <li><b>Si a los 5 minutos no mejora</b>, ponle la segunda adrenalina.</li>
 <li>Tiene que verlo un médico, aunque mejore.</li></ol>
 ${t.map((x,i)=>`<a class="btn b" href="tel:${tel(x)}">Llamar a sus padres${t.length>1?` (${i+1})`:""}</a>`).join("")}
 <p class="nota">Si su alergólogo os ha dado un plan escrito, ese plan manda sobre esta página.</p>
 <button class="btn b" data-a="ajustes">${t.length?"Cambiar teléfonos":"Poner los teléfonos de sus padres"}</button>`)}
function ajustes(){const c=(k,l,v,t="text")=>`<label class="ajuste">${l}<input name="${k}" type="${t}" value="${esc(v)}" autocomplete="off"></label>`;
 hoja(`<h2>Nombres y teléfonos</h2><p class="nota">Se guardan solo en este móvil.</p><form data-f="ajustes">${c("n0","El mayor (el que tiene la alergia)",E.nombres[0])}${c("n1","El mediano",E.nombres[1])}${c("n2","El pequeño",E.nombres[2])}${c("tel1","Teléfono de su madre o su padre",E.tel1,"tel")}${c("tel2","Otro teléfono",E.tel2,"tel")}${c("adr","¿Dónde está la adrenalina?",E.adr)}<button class="btn">Guardar</button></form>`)}
function veredicto(t){const c=comprobar(t),n=esc(nom(0));
 if(c.v==="no")return `<div class="res no"><b class="g">✋ No para ${n}</b>Lleva o suele llevar ${c.que.join(", ")}. ${c.sinLactosa?"«Sin lactosa» quita el azúcar de la leche, la proteína que da alergia sigue ahí. ":""}Lo he visto por: ${esc(c.pal.join(", "))}.</div>`;
 if(c.v==="lee")return `<div class="res lee"><b class="g">🔎 Depende de la marca</b>Lee la etiqueta entera. Si aparece leche, huevo o frutos secos, o avisa de trazas, no se compra.</div>`;
 if(c.v==="fresco")return `<div class="res"><b class="g">🥕 Fresco y al natural</b>Así, sin preparar, no lleva leche, huevo ni frutos secos. Si viene envasado, cocinado o con salsa, lee la etiqueta.</div>`;
 return `<div class="res lee"><b class="g">❓ No lo conozco</b>No puedo decirte que sea seguro. Lee la etiqueta entera o pregunta a sus padres.</div>`}
function planifica(){const o={};return Array.from({length:E.dias},()=>{const dia=[];Object.keys(MOM).filter(k=>E.moms.includes(k)).forEach(k=>{
  const usados=o.u||(o.u=[]);let c=de(k).filter(r=>!usados.includes(r.id));if(!c.length)c=de(k).filter(r=>!dia.some(d=>d[1]===r.id));const r=azar(c);usados.push(r.id);dia.push([k,r.id])});return dia})}
const A={
 mom(i){mom=i;idea=null;busca="";pinta()}, airf(){airf=!airf;const y=scrollY;pinta();scrollTo(0,y)}, otra(){const l=de(mom).filter(r=>r!==idea&&(!airf||conAF(r)));idea=azar(l);pinta()}, ver, cierra(){$("#hoja").close()},
 alista(i){anade(R[i]);guarda();$("#hoja").close();pinta();aviso("Añadido a la compra")},
 fav(i){E.fav=E.fav.includes(i)?E.fav.filter(x=>x!==i):[...E.fav,i];guarda();const y=$("#hoja").scrollTop;ver(i);$("#hoja").scrollTop=y},
 ndias(i){E.dias=+i;E.plan=null;guarda();pinta()}, momp(i){const m=E.moms.includes(i)?E.moms.filter(x=>x!==i):[...E.moms,i];if(!m.length)return aviso("Deja al menos una comida");E.moms=m;E.plan=null;guarda();pinta()},
 plan(){E.plan=planifica();guarda();pinta()},
 cambia(s){const [i,j]=s.split(",").map(Number),u=E.plan.flat().map(x=>x[1]),k=E.plan[i][j][0];let c=de(k).filter(r=>!u.includes(r.id));if(!c.length)c=de(k).filter(r=>!E.plan[i].some(x=>x[1]===r.id));E.plan[i][j]=[k,azar(c).id];guarda();pinta()},
 pasa(){E.plan.flat().forEach(x=>anade(R[x[1]]));guarda();ir("compra");aviso("Ya está todo en la lista")},
 aideas(){ir("ideas")},
 marca(i){const x=E.lista[i],d=DESPENSA[i];if(!x.ok&&d[3])return hoja(`<h2>${d[0]}</h2><p>${d[3]}</p><h3>Busca en la etiqueta</h3><ul><li>Leche, suero, caseína, mantequilla o nata</li><li>Huevo, albúmina o lisozima</li><li>Frutos secos o cacahuete</li><li>«Puede contener» o «trazas» de cualquiera de ellos</li></ul><button class="btn" data-a="leida" data-id="${i}">Leída, no lleva nada de eso</button><button class="btn b" data-a="cierra">Lo lleva o tengo dudas, no lo compro</button>`);x.ok=!x.ok;guarda();pinta()},
 leida(i){E.lista[i].ok=true;guarda();$("#hoja").close();pinta()},
 quita(i){delete E.lista[i];guarda();pinta()}, marcap(i){E.propios[i].ok=!E.propios[i].ok;guarda();pinta()}, quitap(i){E.propios.splice(i,1);guarda();pinta()},
 vacia(){hoja(`<h2>¿Borrar la lista?</h2><p>Se quitará todo lo que hay ahora.</p><button class="btn" data-a="borra">Sí, empezar de nuevo</button><button class="btn b" data-a="cierra">No, dejarla como está</button>`)},
 borra(){E.lista={};E.propios=[];guarda();$("#hoja").close();pinta()},
 async comparte(){let t="Lista de la compra\nTodo sin leche, sin huevo y sin frutos secos.\n";for(const [k,n] of Object.entries(SECCIONES)){const g=Object.keys(E.lista).filter(i=>DESPENSA[i]&&DESPENSA[i][1]===k&&!E.lista[i].ok);if(g.length)t+=`\n${n}\n`+g.map(i=>`- ${DESPENSA[i][0]}${E.lista[i].q?", "+cant(E.lista[i].q,DESPENSA[i][2]):""}${DESPENSA[i][3]?" (leer etiqueta)":""}`).join("\n")+"\n"}
  const p=E.propios.filter(x=>!x.ok);if(p.length)t+="\nAdemás\n"+p.map(x=>"- "+x.t+(x.v==="no"?" (no apto para el alérgico)":x.v==="fresco"?"":" (leer etiqueta)")).join("\n");
  if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else location.href="https://wa.me/?text="+encodeURIComponent(t)},
 propiosi(){E.propios.push({...pend,ok:false});guarda();$("#hoja").close();pinta()},
 ajustes
};
let pend;
const F={
 puede(f){const t=f.t.value.trim();if(t)$("#res").innerHTML=veredicto(t);f.t.blur()},
 propio(f){const t=f.t.value.trim().slice(0,80);if(!t)return;const v=comprobar(t).v;pend={t,v};if(v==="no")return hoja(`<h2>${esc(t)}</h2>${veredicto(t)}<button class="btn" data-a="cierra">No añadirlo</button><button class="btn b" data-a="propiosi">Añadirlo para otra persona</button>`);A.propiosi()},
 ajustes(f){E.nombres=[0,1,2].map(i=>f["n"+i].value.trim());E.tel1=f.tel1.value.trim();E.tel2=f.tel2.value.trim();E.adr=f.adr.value.trim();guarda();$("#hoja").close();pinta();aviso("Guardado")}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b)A[b.dataset.a](b.dataset.id)});
document.addEventListener("input",e=>{if(e.target.id==="busca"){busca=e.target.value;$("#lista").innerHTML=htmlLista()}});
document.addEventListener("submit",e=>{e.preventDefault();F[e.target.dataset.f](e.target.elements)});
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button");if(b)ir(b.dataset.v)});
$("#sos").addEventListener("click",emergencia);
guarda();pinta();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
