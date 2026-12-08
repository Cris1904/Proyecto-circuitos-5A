// 1. CONFIGURACIÓN
const EQUIPO = {
  materia: "Circuitos Electricos",
  profesor: "Luis Alejandro Flores Oropeza",
  integrantes: ["Ulises Raygoza Castañeda", "Cristian de Jesús Vázquez Delgado", "José Eduardo Valadez Pedroza"]
};
const PUNTOS = 25, TOL = 0.02;
const ARCHIVOS = [1, 2, 3, 4, 5, 6].map(n => `datos/nivel${n}.txt`);
const UNIDADES = [
  { titulo: "Unidad 1: Fundamentos", niveles: [0, 1] },
  { titulo: "Unidad 2: Circuitos básicos", niveles: [2, 3] },
  { titulo: "Unidad 3: Análisis de circuitos", niveles: [4, 5] }
];

let NIVELES = [], usuario = { nombre: "", progreso: {} }, quiz = null;

// Atajos
const el = id => document.getElementById(id);
const pintar = html => { el("app").innerHTML = html; };
const img = src => src ? `<p><img src="${src}" alt="Diagrama del circuito" style="max-width:100%;border-radius:8px;background:#fff"></p>` : "";
const lista = txt => (txt || "").split("|").map(x => x.trim()).filter(Boolean);

// 2. GUARDADO EN NAVEGADOR
function guardar() {
  try {
    localStorage.setItem("cd_" + usuario.nombre.toLowerCase(), JSON.stringify(usuario.progreso));
    localStorage.setItem("cd_last", usuario.nombre);
  } catch {}
}

function leerProgreso(nombre) {
  try { return JSON.parse(localStorage.getItem("cd_" + nombre.toLowerCase())) || {}; }
  catch { return {}; }
}

// 3. LECTURA DE .TXT
function leerBloque(texto) {
  const obj = {};
  let clave = "";
  for (const linea of texto.split("\n")) {
    const m = linea.match(/^([A-ZÁÉÍÓÚÑ_]+):\s*(.*)$/);
    if (m) { clave = m[1]; obj[clave] = m[2]; }
    else if (clave) { obj[clave] += " " + linea.trim(); }
  }
  return obj;
}

function parsearNivel(texto) {
  const bloques = texto.replace(/\r/g, "").split(/^---\s*$/m).map(b => b.trim()).filter(Boolean);
  const info = leerBloque(bloques[0]);
  return {
    titulo: info.TITULO, explicacion: info.EXPLICACION, ejemplo: info.EJEMPLO,
    ejemploImg: info.EJEMPLO_IMAGEN, formulas: lista(info.FORMULAS),
    ejercicios: bloques.slice(1).map(b => {
      const c = leerBloque(b), mc = (c.TIPO || "").toLowerCase() === "mc";
      return {
        pregunta: c.PREGUNTA, pista: c.PISTA, proc: c.PROCEDIMIENTO, img: c.IMAGEN,
        tipo: mc ? "mc" : "num", opciones: mc ? lista(c.OPCIONES) : [],
        respuesta: mc ? parseInt(c.RESPUESTA, 10) - 1 : parseFloat(c.RESPUESTA.replace(",", ".")),
        unidad: c.UNIDAD || ""
      };
    })
  };
}

// 4. PANTALLAS
function home() {
  quiz = null;
  if (!usuario.nombre) {
    let ultimo = "";
    try { ultimo = localStorage.getItem("cd_last") || ""; } catch {}
    el("who").textContent = "";
    pintar(`<div class="card">
      <h2>Bienvenido</h2>
      <p>${EQUIPO.materia} · Prof. ${EQUIPO.profesor}</p>
      <p class="tag">Equipo: ${EQUIPO.integrantes.join(", ")}</p>
      <p>Escribe tu nombre para guardar tu avance en este navegador:</p>
      <input type="text" id="nm" value="${ultimo}" placeholder="Tu nombre">
      <p><button class="p" onclick="entrar()">Entrar</button></p></div>`);
    return;
  }

  el("who").textContent = "👤 " + usuario.nombre;
  const hechos = Object.keys(usuario.progreso).length;
  const tarjetas = UNIDADES.map(u => `<h2>${u.titulo}</h2><div class="grid">` + u.niveles.map(i => {
    const p = usuario.progreso[i];
    const estado = p ? `<span class="done">✔ Completado · ${p.pts}/${PUNTOS * 4} pts</span>` : `<span class="tag">Pendiente</span>`;
    return `<button class="lvl card" onclick="teoria(${i})"><b>Nivel ${i + 1}</b><br>${NIVELES[i].titulo}<br>${estado}</button>`;
  }).join("") + `</div>`).join("");

  pintar(`<div class="card">
    <h3>Tu avance: ${hechos} de ${NIVELES.length} niveles completados</h3>
    <div class="bar"><i style="width:${(hechos / NIVELES.length) * 100}%"></i></div></div>${tarjetas}`);
}

function entrar() {
  const nombre = el("nm").value.trim();
  if (!nombre) { el("nm").focus(); return; }
  usuario = { nombre, progreso: leerProgreso(nombre) };
  guardar();
  home();
}

function irLogin() {
  quiz = null;
  usuario.nombre = "";
  home();
}

function teoria(i) {
  const n = NIVELES[i];
  pintar(`<div class="card">
    <span class="tag">Nivel ${i + 1} de ${NIVELES.length}</span>
    <h2>${n.titulo}</h2><p>${n.explicacion}</p>
    <h3>Fórmulas</h3>${n.formulas.map(f => `<div class="formula">${f}</div>`).join("")}
    <h3>Ejemplo resuelto</h3><p>${n.ejemplo}</p>${img(n.ejemploImg)}
    <p><button onclick="home()">← Volver</button> <button class="p" onclick="iniciar(${i})">Comenzar ejercicios →</button></p></div>`);
}

// 5. QUIZ
function iniciar(i) {
  quiz = { nivel: i, idx: 0, intento: 1, aciertos: 0, errores: 0, puntos: 0 };
  mostrarEjercicio();
}

function mostrarEjercicio() {
  const n = NIVELES[quiz.nivel], ej = n.ejercicios[quiz.idx];
  const campo = ej.tipo === "mc"
    ? ej.opciones.map((op, i) => `<label class="opt"><input type="radio" name="op" value="${i}"> ${op}</label>`).join("")
    : `<input type="text" id="num" inputmode="decimal" placeholder="Respuesta (${ej.unidad})" autocomplete="off"> <b>${ej.unidad}</b>`;

  pintar(`<div class="card">
    <span class="tag">Nivel ${quiz.nivel + 1} · Ejercicio ${quiz.idx + 1} de ${n.ejercicios.length}</span>
    <div class="bar"><i style="width:${(quiz.idx / n.ejercicios.length) * 100}%"></i></div>
    <h3>${ej.pregunta}</h3>${img(ej.img)}<div>${campo}</div>
    <p><button class="p" id="chk" onclick="comprobar()">Comprobar</button></p>
    <div id="fb"></div></div>`);
}

function comprobar() {
  const n = NIVELES[quiz.nivel], ej = n.ejercicios[quiz.idx];
  let bien = false;

  if (ej.tipo === "mc") {
    const sel = document.querySelector('input[name="op"]:checked');
    if (!sel) { el("fb").innerHTML = `<div class="fb">Elige una opción.</div>`; return; }
    bien = Number(sel.value) === ej.respuesta;
  } else {
    const val = parseFloat(el("num").value.replace(",", "."));
    if (isNaN(val)) { el("fb").innerHTML = `<div class="fb">Escribe un número.</div>`; return; }
    bien = Math.abs(val - ej.respuesta) <= TOL * Math.abs(ej.respuesta);
  }

  const btnSig = `<p><button class="p" onclick="siguiente()">${quiz.idx + 1 < n.ejercicios.length ? "Siguiente →" : "Ver resultados"}</button></p>`;

  if (bien) {
    quiz.aciertos++;
    quiz.puntos += quiz.intento === 1 ? PUNTOS : PUNTOS / 2;
    el("fb").innerHTML = `<div class="fb ok"><b>✔ ¡Correcto!</b></div>${btnSig}`;
    el("chk").disabled = true;
  } else if (quiz.intento === 1) {
    quiz.intento = 2;
    el("fb").innerHTML = `<div class="fb bad"><b>✘ Incorrecto.</b> Pista: ${ej.pista}<br>Inténtalo de nuevo.</div>`;
  } else {
    quiz.errores++;
    const resp = ej.tipo === "mc" ? ej.opciones[ej.respuesta] : `${ej.respuesta} ${ej.unidad}`;
    el("fb").innerHTML = `<div class="fb bad"><b>✘ Incorrecto.</b> La respuesta correcta es <b>${resp}</b>.<br>Procedimiento: ${ej.proc}</div>${btnSig}`;
    el("chk").disabled = true;
  }
}

function siguiente() {
  quiz.intento = 1;
  quiz.idx++;
  if (quiz.idx < NIVELES[quiz.nivel].ejercicios.length) mostrarEjercicio();
  else resultados();
}

function resultados() {
  const i = quiz.nivel, prev = usuario.progreso[i];
  if (!prev || quiz.puntos >= prev.pts) usuario.progreso[i] = { ac: quiz.aciertos, er: quiz.errores, pts: quiz.puntos };
  guardar();

  pintar(`<div class="card">
    <h2>Resultados: Nivel ${i + 1}</h2><h3>${NIVELES[i].titulo}</h3>
    <p class="ok">Aciertos: <b>${quiz.aciertos}</b></p>
    <p class="bad">Errores: <b>${quiz.errores}</b></p>
    <p>Puntuación: <b>${quiz.puntos} / ${PUNTOS * 4}</b></p>
    <p><button onclick="iniciar(${i})">Reintentar</button>
    ${i + 1 < NIVELES.length ? `<button class="p" onclick="teoria(${i + 1})">Siguiente nivel →</button>` : ""}
    <button onclick="home()">Menú</button></p></div>`);
}

// 6. ARRANQUE
async function arrancar() {
  try {
    for (const a of ARCHIVOS) {
      const r = await fetch(a);
      if (!r.ok) throw new Error(a);
      NIVELES.push(parsearNivel(await r.text()));
    }
    home();
  } catch (e) {
    pintar(`<div class="card"><h2>No se pudieron cargar los ejercicios</h2>
      <p>Ábrela con <b>Live Server</b> en VS Code o en GitHub Pages.</p>
      <p class="tag">Detalle técnico: ${e.message}</p></div>`);
  }
}

arrancar();