// 1. Referencias del DOM (usa 'lista-registros' o 'contenedor-tarjetas' según tu index.html)
const formRegistro = document.getElementById('form-registro');
const inputDescripcion = document.getElementById('descripcion');
const selectTipo = document.getElementById('tipo');
const inputMonto = document.getElementById('monto');
const listaRegistros = document.getElementById('lista-registros');
const totalGastosEl = document.getElementById('total-gastos');

// 2. Estado en memoria: arreglo de registros
let registros = [];

function formatearMonto(valor) {
  return `$${Number(valor).toFixed(2)}`;
}

// Recalcula el total sumando solo los elementos de tipo 'gasto'
function recalcularTotalGastos() {
  const sumaGastos = registros
    .filter((item) => item.tipo === 'gasto')
    .reduce((acumulado, item) => acumulado + Number(item.monto || 0), 0);

  totalGastosEl.textContent = formatearMonto(sumaGastos);
}

// Elimina un registro por su id único, quita su tarjeta del DOM y actualiza el total
function eliminarRegistro(id, elementoTarjeta) {
  registros = registros.filter((item) => item.id !== id);
  elementoTarjeta.remove();
  recalcularTotalGastos();
}

// Crea y dibuja una tarjeta con su botón de eliminar
function renderizarTarjeta(registro) {
  const esGasto = registro.tipo === 'gasto';

  const tarjeta = document.createElement('article');
  tarjeta.dataset.id = String(registro.id);
  tarjeta.className =
    'bg-slate-800/60 border border-rose-950/80 hover:border-rose-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors';

  const badgeClases = esGasto
    ? 'bg-rose-950/90 text-rose-300 border border-rose-800/60'
    : 'bg-slate-900 text-slate-300 border border-slate-700';

  const montoClases = esGasto
    ? 'text-rose-400 font-extrabold text-lg tabular-nums'
    : 'text-slate-400 font-semibold text-base tabular-nums';

  const textoMonto = registro.monto > 0 ? formatearMonto(registro.monto) : 'Sin monto';

  tarjeta.innerHTML = `
    <div class="space-y-1.5">
      <div class="flex items-center gap-2.5">
        <span class="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badgeClases}">
          ${esGasto ? 'Gasto' : 'Tarea'}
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

  // Escucha el clic en el botón eliminar de esta tarjeta específica
  const btnEliminar = tarjeta.querySelector('.btn-eliminar');
  btnEliminar.addEventListener('click', () => {
    eliminarRegistro(registro.id, tarjeta);
  });

  listaRegistros.prepend(tarjeta);
}

// Evento submit del formulario
formRegistro.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const descripcion = inputDescripcion.value.trim();
  const tipo = selectTipo.value;
  const montoNumerico = parseFloat(inputMonto.value);
  const monto = Number.isNaN(montoNumerico) || montoNumerico < 0 ? 0 : montoNumerico;

  if (!descripcion) return;

  const nuevoRegistro = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    descripcion,
    tipo,
    monto,
  };

  registros.push(nuevoRegistro);
  renderizarTarjeta(nuevoRegistro);
  recalcularTotalGastos();

  formRegistro.reset();
  inputDescripcion.focus();
});

// Inicializa el total en $0.00 al cargar
recalcularTotalGastos();