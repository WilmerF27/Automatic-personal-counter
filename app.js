// 1. Clave de almacenamiento y referencias del DOM
const STORAGE_KEY = 'automatic_personal_counter_registros_v1';

const formRegistro = document.getElementById('form-registro');
const inputDescripcion = document.getElementById('descripcion');
const selectTipo = document.getElementById('tipo');
const inputMonto = document.getElementById('monto');
const listaRegistros = document.getElementById('lista-registros');
const totalGastosEl = document.getElementById('total-gastos');
const totalIngresosEl = document.getElementById('total-ingresos');
const balanceTotalEl = document.getElementById('balance-total');

// 2. Estado en memoria
let registros = [];

function normalizarMonto(valor) {
  const numero = parseFloat(valor);
  if (!Number.isFinite(numero) || numero <= 0) {
    return 0;
  }
  return Math.round(numero * 100) / 100;
}

function formatearMoneda(valor) {
  const limpio = Number.isFinite(valor) ? valor : 0;
  const esNegativo = limpio < 0;
  const absoluto = Math.abs(limpio).toFixed(2);
  return esNegativo ? `-$${absoluto}` : `$${absoluto}`;
}

// 3. Guarda el arreglo de registros en localStorage usando JSON.stringify
function guardarEnLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
  } catch (error) {
    console.error('Error al guardar en localStorage:', error);
  }
}

// 4. Lee y valida los registros guardados con JSON.parse
function cargarDesdeLocalStorage() {
  try {
    const datosGuardados = localStorage.getItem(STORAGE_KEY);
    if (!datosGuardados) {
      return [];
    }

    const parsed = JSON.parse(datosGuardados);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((item) => item && typeof item.descripcion === 'string')
      .map((item, indice) => ({
        id: item.id ?? Date.now() + indice,
        descripcion: item.descripcion.trim(),
        tipo: ['tarea', 'gasto', 'ingreso'].includes(item.tipo) ? item.tipo : 'tarea',
        monto: normalizarMonto(item.monto),
      }))
      .filter((item) => item.descripcion.length > 0);
  } catch (error) {
    console.error('Error al leer localStorage:', error);
    return [];
  }
}

// 5. Recalcula totales de gastos, ingresos y balance automáticamente
function recalcularResumen() {
  const totalGastos = registros
    .filter((item) => item.tipo === 'gasto')
    .reduce((acc, item) => acc + normalizarMonto(item.monto), 0);

  const totalIngresos = registros
    .filter((item) => item.tipo === 'ingreso')
    .reduce((acc, item) => acc + normalizarMonto(item.monto), 0);

  const balance = totalIngresos - totalGastos;

  totalGastosEl.textContent = formatearMoneda(totalGastos);
  totalIngresosEl.textContent = formatearMoneda(totalIngresos);
  balanceTotalEl.textContent = formatearMoneda(balance);

  balanceTotalEl.classList.remove('text-white', 'text-rose-300', 'text-rose-500');
  if (balance > 0) {
    balanceTotalEl.classList.add('text-rose-300');
  } else if (balance < 0) {
    balanceTotalEl.classList.add('text-rose-500');
  } else {
    balanceTotalEl.classList.add('text-white');
  }
}

// 6. Elimina un registro del arreglo y del DOM, actualiza localStorage y recalcula
function eliminarRegistro(id, elementoTarjeta) {
  registros = registros.filter((item) => item.id !== id);
  elementoTarjeta.remove();
  guardarEnLocalStorage();
  recalcularResumen();
}

// 7. Renderiza una tarjeta dentro de #lista-registros
function renderizarTarjeta(registro) {
  const tarjeta = document.createElement('article');
  tarjeta.dataset.id = String(registro.id);
  tarjeta.className =
    'bg-slate-800/60 border border-rose-950/80 hover:border-rose-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors';

  let etiquetaTipo = 'Tarea';
  let badgeClases = 'bg-slate-900 text-slate-300 border border-slate-700';
  let montoClases = 'text-slate-400 font-semibold text-base tabular-nums';

  if (registro.tipo === 'gasto') {
    etiquetaTipo = 'Gasto';
    badgeClases = 'bg-rose-950/90 text-rose-300 border border-rose-800/60';
    montoClases = 'text-rose-500 font-extrabold text-lg tabular-nums';
  } else if (registro.tipo === 'ingreso') {
    etiquetaTipo = 'Ingreso';
    badgeClases = 'bg-rose-900/50 text-rose-200 border border-rose-700/60';
    montoClases = 'text-rose-300 font-extrabold text-lg tabular-nums';
  }

  const textoMonto = registro.monto > 0 ? formatearMoneda(registro.monto) : '$0.00';

  tarjeta.innerHTML = `
    <div class="space-y-1.5">
      <div class="flex items-center gap-2.5">
        <span class="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badgeClases}">
          ${etiquetaTipo}
        </span>
        <span class="text-xs text-slate-400">Registro #${registro.id}</span>
      </div>
      <p class="text-white font-medium text-base break-words">${registro.descripcion}</p>
    </div>

    <div class="flex items-center justify-between sm:justify-end gap-4 shrink-0">
      <p class="${montoClases}">${textoMonto}</p>
      <button
        type="button"
        aria-label="Eliminar registro"
        class="btn-eliminar px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-800/60 transition-colors cursor-pointer"
      >
        Eliminar
      </button>
    </div>
  `;

  const btnEliminar = tarjeta.querySelector('.btn-eliminar');
  btnEliminar.addEventListener('click', () => {
    eliminarRegistro(registro.id, tarjeta);
  });

  listaRegistros.prepend(tarjeta);
}

// 8. Dibuja todos los registros guardados en la lista
function renderizarTodosLosRegistros() {
  listaRegistros.innerHTML = '';
  registros.forEach((registro) => {
    renderizarTarjeta(registro);
  });
}

// 9. Manejo del envío del formulario
formRegistro.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const descripcion = inputDescripcion.value.trim();
  if (!descripcion) return;

  const tipo = selectTipo.value;
  const monto = normalizarMonto(inputMonto.value);

  const nuevoRegistro = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    descripcion,
    tipo,
    monto,
  };

  registros.push(nuevoRegistro);
  guardarEnLocalStorage();
  renderizarTarjeta(nuevoRegistro);
  recalcularResumen();

  formRegistro.reset();
  inputDescripcion.focus();
});

// 10. Carga inicial o recarga (F5): restaura datos, dibuja tarjetas y recalcula totales
document.addEventListener('DOMContentLoaded', () => {
  registros = cargarDesdeLocalStorage();
  renderizarTodosLosRegistros();
  recalcularResumen();
});