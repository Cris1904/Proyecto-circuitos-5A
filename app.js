/* ==========================================================
   >>> EDITAR 1: DATOS DEL EQUIPO (se muestran en el inicio)
   ========================================================== */
const EQUIPO = {
  materia: "Circuitos Electricos",
  profesor: "Luis Alejandro Flores Oropeza",
  integrantes: ["Ulises Raygoza Castañeda","Cristian de Jesús Vázquez Delgado","José Eduardo Valadez Pedroza"]
};

/* ==========================================================
   CONFIGURACIÓN: 4 ejercicios x 25 pts = 100 pts por nivel
   Acierto al 1er intento = 25 pts, al 2do intento = 12.5 pts
   TOL = tolerancia de redondeo para respuestas numéricas (2 %)
   ========================================================== */
const PTS = 25, TOL = 0.02;

/* ==========================================================
   >>> EDITAR 2: LOS EJERCICIOS YA NO ESTÁN AQUÍ
   Viven en la carpeta datos/ (nivel1.txt ... nivel6.txt) y las
   imágenes en la carpeta img/. Aquí solo se listan los archivos.
   ========================================================== */
const ARCHIVOS = ["datos/nivel1.txt","datos/nivel2.txt","datos/nivel3.txt","datos/nivel4.txt","datos/nivel5.txt","datos/nivel6.txt"];
let NIVELES = [];

/* Muestra una imagen si el .txt trae IMAGEN o EJEMPLO_IMAGEN */
const imgTag = s => s ? `<p><img src="${s}" alt="Diagrama del circuito" style="max-width:100%;border-radius:8px;background:#fff"></p>` : "";

/* Convierte el texto de un .txt en un objeto de nivel */
function parsear(txt){
  const bloques = txt.replace(/\r/g,"").split(/^---\s*$/m).map(b=>b.trim()).filter(Boolean);
  const campos = b => { const o={}; let k=null;
    b.split("\n").forEach(l => { const m = l.match(/^([A-ZÁÉÍÓÚÑ_]+):\s*(.*)$/);
      if(m){ k=m[1]; o[k]=m[2]; } else if(k){ o[k]+=" "+l.trim(); } });
    return o; };
  const h = campos(bloques[0]);
  return { t:h.TITULO, exp:h.EXPLICACION, ej:h.EJEMPLO, ejImg:h.EJEMPLO_IMAGEN,
    f:(h.FORMULAS||"").split("|").map(x=>x.trim()).filter(Boolean),
    ex:bloques.slice(1).map(b => { const c=campos(b);
      const base={q:c.PREGUNTA, pista:c.PISTA, proc:c.PROCEDIMIENTO, img:c.IMAGEN};
      return (c.TIPO||"").toLowerCase()==="mc"
        ? {...base, tipo:"mc", o:c.OPCIONES.split("|").map(x=>x.trim()), r:parseInt(c.RESPUESTA)-1}   // 1 = primera opción
        : {...base, tipo:"num", r:parseFloat(c.RESPUESTA.replace(",",".")), u:c.UNIDAD||""}; }) };
}

async function cargar(){
  try{
    NIVELES = await Promise.all(ARCHIVOS.map(a => fetch(a).then(r => { if(!r.ok) throw new Error(a); return r.text(); }).then(parsear)));
    return true;
  }catch(e){
    $("app").innerHTML = `<div class="card"><h2>No se pudieron cargar los ejercicios</h2>
      <p>Los archivos .txt solo se pueden leer cuando la página se abre desde un servidor, no con doble clic. Opciones:</p>
      <ul><li>VS Code: extensión <b>Live Server</b> → clic derecho en index.html → Open with Live Server.</li>
      <li>Terminal en esta carpeta: <code>python -m http.server</code> y abre <code>http://localhost:8000</code>.</li>
      <li>Publicarla en GitHub Pages o Netlify Drop.</li></ul>
      <p class="tag">Detalle técnico: ${e.message}</p></div>`;
    return false;
  }
}

/* >>> EDITAR 3: UNIDADES (índices de los niveles de arriba) */
const UNIDADES = [
  {t:"Unidad 1: Fundamentos", n:[0,1]},
  {t:"Unidad 2: Circuitos básicos", n:[2,3]},
  {t:"Unidad 3: Análisis de circuitos", n:[4,5]}
];

/* ===================== LÓGICA (no necesitas tocar) ===================== */
const $ = id => document.getElementById(id);
let S = {name:"", prog:{}}, Q = null;
const key = () => "cd_" + S.name.toLowerCase();
const save = () => { try { localStorage.setItem(key(), JSON.stringify(S.prog)); localStorage.setItem("cd_last", S.name); } catch(e){} };
const load = n => { try { return JSON.parse(localStorage.getItem("cd_" + n.toLowerCase())) || {}; } catch(e){ return {}; } };

function home(){
  Q = null;
  if(!S.name){
    let last = ""; try{ last = localStorage.getItem("cd_last") || ""; }catch(e){}
    $("who").textContent = "";
    $("app").innerHTML = `<div class="card"><h2>Bienvenido</h2>
      <p>${EQUIPO.materia} · Prof. ${EQUIPO.profesor}</p>
      <p class="tag">Equipo: ${EQUIPO.integrantes.join(", ")}</p>
      <p>Escribe tu nombre para guardar tu avance en este navegador:</p>
      <input type="text" id="nm" value="${last}" placeholder="Tu nombre">
      <p><button class="p" onclick="entrar()">Entrar</button></p></div>`;
    return;
  }
  $("who").textContent = "👤 " + S.name;
  const total = NIVELES.length, hechos = Object.keys(S.prog).length;
  let h = `<div class="card"><h3>Tu avance: ${hechos} de ${total} niveles completados</h3>
    <div class="bar"><i style="width:${hechos/total*100}%"></i></div></div>`;
  UNIDADES.forEach(u => {
    h += `<h2>${u.t}</h2><div class="grid">`;
    u.n.forEach(i => {
      const p = S.prog[i];
      h += `<button class="lvl card" onclick="teoria(${i})"><b>Nivel ${i+1}</b><br>${NIVELES[i].t}<br>
        ${p ? `<span class="done">✔ Completado · ${p.pts}/${PTS*4} pts</span>` : `<span class="tag">Pendiente</span>`}</button>`;
    });
    h += `</div>`;
  });
  $("app").innerHTML = h;
}
function entrar(){
  const n = $("nm").value.trim();
  if(!n){ $("nm").focus(); return; }
  S.name = n; S.prog = load(n); save(); home();
}

function teoria(i){
  const L = NIVELES[i];
  $("app").innerHTML = `<div class="card"><span class="tag">Nivel ${i+1} de ${NIVELES.length}</span>
    <h2>${L.t}</h2><p>${L.exp}</p>
    <h3>Fórmulas</h3>${L.f.map(x=>`<div class="formula">${x}</div>`).join("")}
    <h3>Ejemplo resuelto</h3><p>${L.ej}</p>${imgTag(L.ejImg)}
    <p><button onclick="home()">← Volver</button> <button class="p" onclick="iniciar(${i})">Comenzar ejercicios →</button></p></div>`;
}

function iniciar(i){ Q = {i, k:0, att:1, ac:0, er:0, pts:0}; ejercicio(); }

function ejercicio(){
  const L = NIVELES[Q.i], e = L.ex[Q.k];
  let ans = e.tipo === "mc"
    ? e.o.map((o,j)=>`<label class="opt"><input type="radio" name="op" value="${j}"> ${o}</label>`).join("")
    : `<input type="text" id="num" inputmode="decimal" placeholder="Respuesta (${e.u})" autocomplete="off"> <b>${e.u}</b>`;
  $("app").innerHTML = `<div class="card"><span class="tag">Nivel ${Q.i+1} · Ejercicio ${Q.k+1} de ${L.ex.length}</span>
    <div class="bar"><i style="width:${Q.k/L.ex.length*100}%"></i></div>
    <h3>${e.q}</h3>${imgTag(e.img)}<div>${ans}</div>
    <p><button class="p" id="chk" onclick="comprobar()">Comprobar</button></p>
    <div id="fb"></div></div>`;
}

function comprobar(){
  const e = NIVELES[Q.i].ex[Q.k];
  let ok = false;
  if(e.tipo === "mc"){
    const s = document.querySelector('input[name=op]:checked');
    if(!s){ $("fb").innerHTML = `<div class="fb">Elige una opción.</div>`; return; }
    ok = +s.value === e.r;
  } else {
    const v = parseFloat($("num").value.replace(",", "."));
    if(isNaN(v)){ $("fb").innerHTML = `<div class="fb">Escribe un número.</div>`; return; }
    ok = Math.abs(v - e.r) <= TOL * Math.abs(e.r);   // margen por redondeo
  }
  const resp = e.tipo === "mc" ? e.o[e.r] : e.r + " " + e.u;
  const sig = `<p><button class="p" onclick="siguiente()">${Q.k+1 < NIVELES[Q.i].ex.length ? "Siguiente →" : "Ver resultados"}</button></p>`;
  if(ok){
    Q.ac++; Q.pts += Q.att === 1 ? PTS : PTS/2;
    $("fb").innerHTML = `<div class="fb ok"><b>✔ ¡Correcto!</b></div>${sig}`;
    $("chk").disabled = true;
  } else if(Q.att === 1){
    Q.att = 2;
    $("fb").innerHTML = `<div class="fb bad"><b>✘ Incorrecto.</b> Pista: ${e.pista}<br>Inténtalo de nuevo.</div>`;
  } else {
    Q.er++;
    $("fb").innerHTML = `<div class="fb bad"><b>✘ Incorrecto.</b> La respuesta correcta es <b>${resp}</b>.<br>Procedimiento: ${e.proc}</div>${sig}`;
    $("chk").disabled = true;
  }
}

function siguiente(){
  Q.att = 1; Q.k++;
  Q.k < NIVELES[Q.i].ex.length ? ejercicio() : resultados();
}

function resultados(){
  const prev = S.prog[Q.i];
  if(!prev || Q.pts >= prev.pts) S.prog[Q.i] = {ac:Q.ac, er:Q.er, pts:Q.pts};  // guarda el mejor intento
  save();
  const i = Q.i;
  $("app").innerHTML = `<div class="card"><h2>Resultados: Nivel ${i+1}</h2><h3>${NIVELES[i].t}</h3>
    <p class="ok">Aciertos: <b>${Q.ac}</b></p><p class="bad">Errores: <b>${Q.er}</b></p>
    <p>Puntuación: <b>${Q.pts} / ${PTS*4}</b></p>
    <p><button onclick="iniciar(${i})">Reintentar</button>
    ${i+1 < NIVELES.length ? `<button class="p" onclick="teoria(${i+1})">Siguiente nivel →</button>` : ""}
    <button onclick="home()">Menú</button></p></div>`;
}

/* Al abrir: recuerda al último alumno en este navegador */
cargar().then(ok => { if(ok) home(); });
