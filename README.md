# Tech Invoice Studio

Generador de facturas comerciales (*invoices*) minimalistas estilo **Stripe / SaaS**, diseñado para negocios tecnológicos, agencias y desarrolladores independientes.

Construido como una aplicación **100% *client-side***: sin backend, sin bases de datos remotas, con privacidad total sobre tu información fiscal y lista para desplegarse gratis en **Cloudflare Pages** o **Vercel**.

**▶ Demo en vivo:** [tech-invoice-sga.gpazop.workers.dev](https://tech-invoice-sga.gpazop.workers.dev)

> **Aviso legal:** el documento generado es una *Commercial Invoice* (documento comercial de cobro), **no** una factura electrónica tributaria. Ver [`docs/SPEC.md`](./docs/SPEC.md) §1 para el marco legal (Perú: exportación de servicios 0% IGV / recibo por honorarios; clientes locales).

---

## Características principales

*   **Diseño estándar tech:** Estructura limpia inspirada en Stripe (bloque de acción destacado, tabla sin ruido visual e instrucciones de pago directas).
*   **Bilingüe por documento (ES/EN):** plantilla en español por defecto (público peruano/latino) con selector a inglés para facturas al extranjero.
*   **Pie de página fijo en el PDF:** el aviso legal se repite al pie de cada página impresa sin solapar el contenido.
*   **Pago local (Perú):** CCI + Yape con zona de QR oficial exclusiva para Yape.
*   **Privacidad por diseño:** todos los datos fiscales, clientes e historial viven exclusivamente en el `localStorage` de tu navegador. El código publicado solo contiene *placeholders*.
*   **Portabilidad:** exportación e importación de respaldos completos en formato `.json` (validados con Zod).
*   **Multimoneda:** soporte nativo para `USD`, `EUR` y `PEN`.
*   **Exportación a PDF:** optimizado para formato A4 y US Letter mediante `@media print`.

---

## Stack Tecnológico

*   **Core:** Vite + React 19 + TypeScript
*   **Estilos:** Tailwind CSS v4
*   **Estado y Persistencia:** Zustand (`persist` middleware)
*   **Validación:** Zod
*   **Iconografía:** Lucide React

---

## Documentación del Proyecto

Antes de escribir código o modificar el esquema de datos, revisa los documentos base en la carpeta `docs/`:

1.  [`docs/SPEC.md`](./docs/SPEC.md) — Marco legal (Perú e internacional), especificación de campos por zona, cláusulas legales y contrato de datos en TypeScript.
2.  [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Estructura de carpetas, decisiones de arquitectura (motor de PDF), seguridad y guía de despliegue.

---

## Inicio Rápido (Setup Local)

```bash
# 1. Clonar el repositorio
git clone https://github.com/<tu-usuario>/tech-invoice-sga.git
cd tech-invoice-sga

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

---

## Personalización (datos reales)

El código distribuido usa **placeholders** (`src/lib/defaults.ts`). Para usar tus datos reales:

1.  Ábrela en tu navegador y edítalos desde el panel (Zona B: emisor/cliente, Zona E: banco/CCI/Yape). Quedan guardados **solo en tu navegador** (`localStorage`).
2.  Haz un **Backup JSON** desde la barra superior y guárdalo fuera del repo: te permite restaurar tu perfil en otro navegador.
3.  **Nunca** subas a git archivos de respaldo (`.json`), PDFs exportados ni `.env`: ya están cubiertos por `.gitignore` (`*.invoice.json`, `backups/`, `*.pdf`).

---

## Despliegue

El proyecto genera un *bundle* estático en `dist/`, compatible sin configuración adicional con:

*   **Cloudflare Pages (recomendado):** conectar repositorio → Build Command: `npm run build` → Output Directory: `dist`. Opcional: proteger la URL con **Cloudflare Access** (Zero Trust, plan gratuito) si tus datos reales están en el bundle de un fork privado.
*   **Vercel:** conectar repositorio → Build Command: `npm run build` → Output Directory: `dist`.

> **Nota de seguridad:** nunca subas archivos de respaldo (`.json`) ni PDFs con datos reales a un repositorio público. Si cambias los *placeholders* de `defaults.ts` por tus datos reales, mantén el repo **privado** o revierte esos cambios antes de un push público.

---

## Licencia

MIT — ver [`LICENSE`](./LICENSE). El logo y la marca **SGA** incluidos en el código son propiedad de su titular; si publicas un fork, reemplázalos por los tuyos.
