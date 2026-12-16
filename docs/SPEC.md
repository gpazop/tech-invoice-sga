# Especificación Legal y Funcional (`SPEC.md`)

Este documento define el alcance legal, la estructura visual (basada en el estándar SaaS de Stripe), las cláusulas recomendadas y el contrato de datos para **Tech Invoice Studio**.

---

## 1. Marco Legal: *Commercial Invoice* vs. Comprobante Fiscal

Es fundamental distinguir la validez del documento generado por esta aplicación:

*   **Documento generado:** *Commercial Invoice* (documento comercial de cobro). Sirve para que el departamento de Cuentas por Pagar (*Accounts Payable*) de un cliente extranjero apruebe y ejecute transferencias. **No reemplaza una factura electrónica tributaria** (la cual requiere firma digital X.509 y validación ante la autoridad fiscal).

### Escenario A: Clientes en el extranjero desde Perú (Exportación de Servicios)
*   **Al cliente:** Se le envía el PDF limpio generado por esta aplicación.
*   **Ante SUNAT:** Se respalda el ingreso emitiendo internamente una **Factura Electrónica de Exportación de Servicios** (nunca boleta), la cual puede emitirse en dólares (`USD`) y está **inafecta del IGV (0%)**.
*   **Requisito previo:** Estar inscrito gratuitamente en el *Registro de Exportadores de Servicios* a través de SUNAT Operaciones en Línea (Clave SOL) antes de la primera emisión.
*   **Clientes en EE. UU.:** Pueden solicitar por única vez el formulario **W-8BEN** (persona natural) o **W-8BEN-E** (persona jurídica / SAC) para exonerar retenciones del 30% del IRS.

### Escenario B: Clientes locales en Perú
*   El PDF generado solo tiene carácter informativo (**Proforma, Cotización o Solicitud de Pago**). No otorga crédito fiscal ni sustenta gasto ante SUNAT.
*   Para emitir facturas locales válidas desde la app en el futuro, se requeriría integración vía API con un PSE/OSE autorizado (serie oficial, código QR y *hash*).

---

## 2. Especificación de Campos (Estándar Legal + Estructura Stripe)

El diseño se divide en 5 zonas en orden visual descendente:

### Zona A: Encabezado e Identificación
*   **Título explícito:** `INVOICE` (o `COMMERCIAL INVOICE` / `PAYMENT REQUEST` según corresponda).
*   **Número correlativo único (`invoiceNumber`):** Formato recomendado `INV-YYYY-0001`. Nunca reutilizar números; si se anula una factura, marcar como `VOID` o emitir nota de crédito.
*   **Fechas obligatorias:**
    *   `Issue Date` (Fecha de emisión) en formato inequívoco (ej. `Dec 15, 2026` o ISO `2026-12-15`).
    *   `Due Date` (Fecha de vencimiento).
*   **Referencia opcional (`poNumber`):** Número de Orden de Compra (*Purchase Order*), frecuentemente requerido por empresas medianas y grandes en tech.

### Zona B: Datos de las Partes (*From* y *Bill To*)
*   **Emisor (*From*):** Razón social legal, nombre comercial/logo, identificación fiscal (`RUC` / `Tax ID`), dirección fiscal completa y correo de facturación (`billing@tuempresa.com`).
*   **Cliente (*Bill To*):** Razón social legal, identificación fiscal (`EIN`, `VAT`, `RUC`, `RFC`, `NIT`), dirección legal y contacto de Cuentas por Pagar.

### Zona C: Bloque de Resumen Ejecutivo (Sello visual Stripe)
*   **Monto destacado:** Ej. `$4,500.00 USD due Dec 30, 2026`.
*   **Enlace de pago (opcional):** Botón o enlace directo (`Pay online`) hacia Stripe, Wise o pasarela de cobro.

### Zona D: Tabla de Conceptos (*Line Items*)
*   **Descripción granular:** Detalle del servicio y periodo facturado (ej. *Software Development Services — Sprint 12 (Dec 1–15, 2026)*).
*   **Cantidad y unidad (`Qty`):** Horas, unidades, meses o hitos.
*   **Precio unitario (`Unit Price`)** e **Importe (`Amount`)**.
*   **Bloque de totales:** `Subtotal`, `Discount` (si aplica), `Tax / VAT / IGV` (mostrar `0%` explícitamente en exportación) y **`Amount Due`** con código ISO de divisa (`USD`, `EUR`, `PEN`).

### Zona E: Instrucciones de Pago y Cláusulas Legales (*Footer*)
*   **Datos bancarios completos:**
    *   *SWIFT / Wire:* Beneficiario, Banco, Dirección del banco, Cuenta/IBAN, Código SWIFT/BIC.
    *   *ACH (EE. UU.):* Account Holder, Routing Number (ABA), Account Number, Account Type (Checking).
    *   *Local (Perú):* Banco, Número de cuenta y CCI.

---

## 3. Cláusulas Legales Estándar (*Notes & Terms*)

Textos base configurables en el pie de página del documento:

*   **Término de pago:**
    > *Payment Terms: Net 15. Please include the invoice number in your transfer reference.*
*   **Comisiones bancarias:**
    > *All bank transfer and intermediary fees are the responsibility of the payer (OUR instruction).*
*   **Impuestos internacionales (Exportación de servicios):**
    > *Export of digital/software services. Tax exempt / 0% VAT under applicable export regulations. Any local withholding taxes or reverse-charge VAT are the responsibility of the client.*
*   **Aviso de documento comercial (opcional):**
    > *This document is a commercial invoice for international payment processing.*

---

## 4. Contrato de Datos (`src/types/invoice.ts`)

```typescript
export interface Party {
  legalName: string;
  tradeName?: string;
  taxIdLabel: 'RUC' | 'EIN' | 'VAT' | 'Tax ID' | 'RFC' | 'NIT';
  taxId: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
  email: string;
  logoUrl?: string; // URL o data-URI opcional (ver Zona B)
}

export interface LineItem {
  id: string;
  description: string;
  subDescription?: string; // Ej: "Period: Dec 1 - Dec 15, 2026"
  quantity: number;
  unit: 'hrs' | 'units' | 'months' | 'milestone';
  unitPrice: number;
}

export interface PaymentDetails {
  method: 'ACH' | 'SWIFT' | 'LOCAL_PE' | 'PAYMENT_LINK';
  beneficiaryName: string;
  bankName?: string;
  accountNumber?: string;
  routingOrSwift?: string;
  cci?: string; // Solo si aplica a Perú
  paymentUrl?: string;
  yapeNumber?: string; // Número de Yape (solo LOCAL_PE)
  yapeQrUrl?: string;  // Imagen del QR oficial de Yape (data-URL o URL)
}

export interface InvoiceDocument {
  schemaVersion: 1;
  invoiceNumber: string;      // Ej: "INV-2026-001"
  poNumber?: string;          // Purchase Order del cliente
  issueDate: string;          // YYYY-MM-DD
  dueDate: string;            // YYYY-MM-DD
  currency: 'USD' | 'EUR' | 'PEN';
  status: 'DRAFT' | 'SENT' | 'PAID' | 'VOID';
  language?: 'es' | 'en'; // Idioma de la plantilla; 'es' por defecto
  issuer: Party;
  client: Party;
  items: LineItem[];
  discountPercent: number;
  taxRate: number;            // 0 para exportación, 18 para IGV local
  taxLabel: string;           // Ej: "Tax (Export 0%)" o "IGV (18%)"
  paymentDetails: PaymentDetails;
  notes?: string;
  legalTerms?: string;
}

/** Respaldos portables .json (export/import). Ver ARCHITECTURE.md §5. */
export interface BackupDocument {
  schemaVersion: 1;
  exportedAt: string; // ISO 8601
  issuer: Party;
  clients: Party[];
  invoices: InvoiceDocument[];
  lastNumberByYear: Record<string, number>;
}
```

> **Idioma de la plantilla:** el campo `language` guarda el idioma **por documento** (`es` por defecto, orientado al público peruano/latino; `en` para facturas al extranjero). Los textos libres del usuario (`notes`, `legalTerms`, `taxLabel`) no se traducen automáticamente: se editan tal cual aparecen en el PDF. El diccionario de la plantilla vive en `src/lib/i18n.ts`.