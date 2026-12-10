# Automatic Personal Counter

Aplicación web ligera para registrar y organizar **tareas**, **ingresos** y **gastos** en tiempo real, con recálculo automático del resumen financiero, eliminación individual de registros y persistencia local en el navegador mediante `localStorage`.

**Demo en vivo (GitHub Pages):** [https://wilmerf27.github.io/Automatic-personal-counter/](https://wilmerf27.github.io/Automatic-personal-counter/)



## Funcionalidades principales

- **Gestión de tres tipos de registros:** Crea y visualiza **tareas**, **gastos** e **ingresos** desde un único formulario con descripción y monto opcional (`0.00` por defecto).
- **Cálculo en vivo de totales y balance:** Recalcula automáticamente el **Total de gastos**, el **Total de ingresos** y el **Balance** (`ingresos - gastos`) cada vez que se agrega o elimina un registro, sin errores ni valores `NaN` cuando los montos son `0.00` o no quedan gastos.
- **Eliminación precisa por tarjeta:** Cada tarjeta incluye un botón **Eliminar** que quita ese registro específico del arreglo en memoria, borra su tarjeta del DOM y actualiza de inmediato los totales.
- **Persistencia en `localStorage`:** Guarda los registros con `JSON.stringify` al agregar o eliminar elementos y los restaura con `JSON.parse` al cargar o recargar la página (`F5`), redibujando todas las tarjetas y recalculando el resumen.
- **Diseño responsive:** Interfaz adaptable a móviles, tablets y escritorio construida con Tailwind CSS.



## Tecnologías utilizadas

- **HTML5:** Estructura semántica de la interfaz y formulario de registro (`index.html`).
- **Tailwind CSS (CDN):** Estilos utilitarios, diseño responsive y maquetación de tarjetas y paneles de resumen.
- **JavaScript (Vanilla JS):** Gestión de estado, renderizado dinámico de tarjetas, cálculo de totales/balance y persistencia en `localStorage` (`app.js`).
- **GitHub Pages:** Alojamiento y publicación en vivo del sitio estático.
