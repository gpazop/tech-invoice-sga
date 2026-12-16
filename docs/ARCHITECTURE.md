# Arquitectura del Repositorio (`ARCHITECTURE.md`)

Este documento detalla la estructura de carpetas, el stack tecnológico, la estrategia de generación de PDFs, el manejo de privacidad y el despliegue de **Tech Invoice Studio**.

---

## 1. Principios de Diseño

1.  **100% *Client-Side* (SPA):** Cero costos de servidor y cero exposición de datos financieros a terceros.
2.  **Separación de responsabilidades:** La lógica matemática/legal (`src/lib/`) está completamente desacoplada de las plantillas visuales (`src/components/preview/templates/`).
3.  **Privacidad en repositorios públicos:** El código fuente solo contiene datos de ejemplo (*placeholders* en `src/lib/defaults.ts`); los datos reales se cargan desde la UI y residen únicamente en el navegador del usuario (`localStorage`) y en sus backups `.json` locales.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Justificación |
| :--- | :--- | :--- |
| **Build & UI** | Vite + React 19 + TypeScript | Más ligero y rápido que Next.js para apps estáticas; despliegue idéntico en Vercel y Cloudflare Pages. |
| **Estilos** | Tailwind CSS v4 | Precisión tipográfica para replicar el estilo Stripe y soporte nativo de clases `print:*`. |
| **Estado** | Zustand (`persist`) | Sincronización automática con `localStorage` con mínimo *boilerplate*. |
| **Validación** | Zod | Validación estricta de formularios y migración segura de respaldos `.json`. |
| **PDF** | CSS `@media print` | Cero duplicación de código; texto seleccionable y enlaces clicables. |

---

## 3. Estructura de Carpetas

```text
tech-invoice-studio/
├── docs/
│   ├── SPEC.md                     # Documentación legal, campos y contrato TypeScript
│   └── ARCHITECTURE.md             # Este documento
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx                 # Layout split-screen: Editor (izq) + Preview A4 (der)
│   │   └── main.tsx
│   ├── types/
│   │   └── invoice.ts              # Interfaces TypeScript (Party, LineItem, InvoiceDocument)
│   ├── schemas/
│   │   └── invoice.schema.ts       # Validación Zod y migración de versiones JSON
│   ├── store/
│   │   ├── useInvoiceStore.ts      # Estado del invoice activo + correlativos
│   │   ├── useProfilesStore.ts     # Perfil fiscal del emisor + directorio de clientes
│   │   └── storage.ts              # Utilidades para Exportar/Importar backup .json
│   ├── lib/
│   │   ├── calculations.ts         # Funciones puras: subtotal, descuentos, impuestos, total
│   │   ├── formatters.ts           # Intl.NumberFormat (USD/EUR/PEN) y fechas ISO/EN
│   │   ├── i18n.ts                 # Diccionario ES/EN de la plantilla (por documento)
│   │   └── defaults.ts             # Placeholders públicos + cláusulas de ejemplo
│   ├── components/
│   │   ├── brand/
│   │   │   └── SgaLogo.tsx           # Logo SGA inline (currentColor, desde sga-logo.svg)
│   │   ├── editor/                 # Panel izquierdo: formularios por zona (A-E)
│   │   │   ├── HeaderForm.tsx
│   │   │   ├── PartiesForm.tsx
│   │   │   ├── LineItemsForm.tsx
│   │   │   ├── PaymentForm.tsx
│   │   │   └── LegalTermsForm.tsx
│   │   ├── preview/                # Panel derecho: lienzo visual listo para PDF
│   │   │   ├── InvoiceCanvas.tsx   # Contenedor con proporciones exactas A4 / US Letter
│   │   │   └── templates/
│   │   │       └── StripeTemplate.tsx
│   │   └── toolbar/                # Barra superior: Exportar PDF, Backup JSON, Moneda
│   │       └── ActionBar.tsx
│   └── styles/
│       ├── index.css               # Tailwind y fuentes (Inter / Geist)
│       └── print.css               # Reglas @page y @media print
├── .gitignore
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

---

## 4. Decisión Arquitectónica: Motor de PDF

*   **Fase 1 (MVP) — HTML/Tailwind + `@media print`:**
    *   El componente `StripeTemplate.tsx` se usa tanto para la vista previa como para la impresión (`window.print()`), ocultando el editor con `print:hidden`.
    *   Se configuran reglas `@page { size: A4; margin: 0; }` en `src/styles/print.css` para evitar márgenes y encabezados del navegador.
    *   **Pie fijo por página:** el aviso legal inferior es `position: fixed; bottom: 10mm` dentro de la plantilla y el artículo usa `box-decoration-break: clone` con `padding-bottom: 16mm` en impresión, de modo que el padding se clona en cada página y reserva el espacio del pie sin solapes ni páginas fantasma (los offset negativos y el margen inferior de `@page` rompen la fragmentación en Chrome/Edge: evitarlos). La Zona E fluye tras la tabla en impresión (sin `mt-auto`) y la fila Notas/Términos es fragmentable por líneas.
*   **Fase 2 (Opcional) — `@react-pdf/renderer`:**
    *   Si en el futuro se requiere descarga directa de archivos binarios con un clic (`INV-2026-001.pdf`) o manejo avanzado de múltiples páginas (30+ ítems), se puede añadir un renderizador paralelo sin modificar `src/lib/` ni `src/store/`.

---

## 5. Flujo de Datos, Seguridad y Respaldos

1.  **Persistencia Local:** `useInvoiceStore` y `useProfilesStore` persisten automáticamente en `localStorage`.
2.  **Respaldo Portable (`.json`):**
    *   `Export Backup`: Descarga un archivo JSON con el perfil emisor, clientes guardados, último correlativo e historial.
    *   `Import Backup`: Valida el JSON con `invoice.schema.ts` antes de hidratar el estado.
3.  **Versionado (`schemaVersion`):** Cada documento y respaldo incluye `schemaVersion: 1` para permitir migraciones futuras sin pérdida de datos.
4.  **Higiene de Git (`.gitignore`):**
    ```gitignore
    # Respaldos locales con datos reales
    *.invoice.json
    backups/
    # PDFs exportados (contienen datos fiscales/de clientes)
    *.pdf
    .env
    .env.local
    ```

---

## 6. Despliegue y Control de Acceso

*   **Build Command:** `npm run build`
*   **Output Directory:** `dist`
*   **Despliegue continuo:** Push a `main` despliega automáticamente en Vercel o Cloudflare Pages.
*   **Cloudflare Pages (recomendado):** *Workers & Pages → Create → Pages → Connect Git* con Build Command `npm run build` y Output Directory `dist`. Alternativa sin Git: `npx wrangler pages deploy dist` tras el build. Para proteger la URL cuando `defaults.ts` tenga datos reales (fork privado), usar **Cloudflare Access** (Zero Trust, plan gratuito) con allowlist por correo; con placeholders públicos el acceso abierto es seguro.
*   **Privacidad adicional (opcional):** Si deseas restringir el acceso a la URL pública, puedes activar **Cloudflare Zero Trust (Access)** gratis en Cloudflare Pages para requerir autenticación por correo antes de cargar la app.