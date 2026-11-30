# Contrato API v1 · CuentaClara

API simulada en `js/api/cuentaclara-api.js`. Las pantallas no usan `localStorage` directo: todo pasa por esta API. Los DTO viajan por la API; los modelos viven dentro de la app. La traducción está en [mapeo-v1.md](mapeo-v1.md).

## 1. Convenciones

1. **Propiedades JSON en `snake_case`:** `monto_centimos`, `creado_en`, `limite_centimos`.
2. **Montos como enteros en céntimos:** `1850` = `S/ 18.50`. Tope: `1000000` = `S/ 10 000.00`.
3. **Fechas en `YYYY-MM-DD`:** `"2026-11-15"`. Los meses en `YYYY-MM`: `"2026-11"`. Incluye `creado_en`.
4. **Enumeraciones en MAYÚSCULAS:**
   - `tipo`: `"GASTO"` | `"INGRESO"`.
   - `categoria`: `"COMIDA"` | `"TRANSPORTE"` | `"VIVIENDA"` | `"SERVICIOS"` | `"OCIO"` | `"OTROS"` | `"TRABAJO"` | `"OTROS_INGRESOS"`.
   - Categorías de gasto: `COMIDA`, `TRANSPORTE`, `VIVIENDA`, `SERVICIOS`, `OCIO`, `OTROS`. Categorías de ingreso: `TRABAJO`, `OTROS_INGRESOS`. Un `GASTO` solo admite categorías de gasto; un `INGRESO`, solo de ingreso.

## 2. DTO

### MovimientoDTO

| Campo | Tipo | Regla |
|---|---|---|
| `id` | string | Formato `mov_0001`. Lo asigna la API. No se reutiliza, aunque el movimiento se elimine. |
| `tipo` | `"GASTO"` \| `"INGRESO"` | Obligatorio. |
| `categoria` | enum | Obligatorio. Coherente con `tipo`. |
| `monto_centimos` | entero | `1` a `1000000`. |
| `fecha` | `YYYY-MM-DD` | Hoy o anterior, dentro de los últimos `60` días al crear o editar. |
| `descripcion` | string | Obligatoria, sin solo espacios, máximo `60` caracteres. |
| `creado_en` | `YYYY-MM-DD` | Lo asigna la API al crear. No cambia al editar. |

### CrearMovimientoDTO y ActualizarMovimientoDTO

Mismos campos que `MovimientoDTO` sin `id` ni `creado_en`. Todos son obligatorios. `ActualizarMovimientoDTO` reemplaza el movimiento completo y aplica las mismas validaciones que crear.

```json
{ "tipo": "GASTO", "categoria": "COMIDA", "monto_centimos": 1850, "fecha": "2026-11-15", "descripcion": "Menú ejecutivo Miraflores" }
```

### PresupuestoDTO

| Campo | Tipo | Regla |
|---|---|---|
| `categoria` | enum de gasto | Solo `COMIDA`, `TRANSPORTE`, `VIVIENDA`, `SERVICIOS`, `OCIO`, `OTROS`. |
| `limite_centimos` | entero | `0` a `1000000`. |

### GuardarPresupuestosDTO

```json
{ "presupuestos": [ { "categoria": "COMIDA", "limite_centimos": 60000 } ] }
```

La lista no repite categorías. Las categorías ausentes conservan su límite.

### ErrorDTO

```json
{ "error": { "codigo": "VALIDACION", "mensaje": "Revisa los campos marcados.", "detalles": [ { "campo": "monto_centimos", "mensaje": "Debe ser un entero entre 1 y 1000000." } ] } }
```

`detalles` solo aparece en `VALIDACION`. `campo` usa el nombre `snake_case` del DTO.

## 3. Endpoints

| # | Método y ruta | Entrada | Respuestas |
|---|---|---|---|
| 1 | `GET /api/v1/movimientos?mes=YYYY-MM` | query `mes` | `200 { "mes": "2026-11", "movimientos": MovimientoDTO[] }` · `422 VALIDACION` |
| 2 | `POST /api/v1/movimientos` | `CrearMovimientoDTO` | `201 MovimientoDTO` · `422 VALIDACION` |
| 3 | `PUT /api/v1/movimientos/{id}` | `ActualizarMovimientoDTO` | `200 MovimientoDTO` · `404 NO_ENCONTRADO` · `409 FUERA_DE_MES_ACTUAL` · `422 VALIDACION` |
| 4 | `DELETE /api/v1/movimientos/{id}` | — | `204` · `404 NO_ENCONTRADO` · `409 FUERA_DE_MES_ACTUAL` |
| 5 | `GET /api/v1/presupuestos?mes=YYYY-MM` | query `mes` | `200 { "mes": "2026-11", "presupuestos": PresupuestoDTO[] }` · `422 VALIDACION` |
| 6 | `PUT /api/v1/presupuestos/{mes}` | `GuardarPresupuestosDTO` | `200 { "mes": "2026-11", "presupuestos": PresupuestoDTO[] }` · `422 VALIDACION` |
| 7 | `GET /api/v1/movimientos/{id}` | — | `200 MovimientoDTO` · `404 NO_ENCONTRADO` |

Reglas por endpoint:

- **1:** ordena por `fecha` descendente y luego por `id`. `mes` ausente o con formato inválido da `422`.
- **3 y 4:** solo movimientos del mes en curso. Un movimiento de otro mes da `409 FUERA_DE_MES_ACTUAL`. Un `id` inexistente da `404`. El `404` se evalúa antes que el `409`.
- **3:** si el `PUT` cambia la `fecha` a otro mes, la validación de fecha del movimiento aplica igual (hoy o anterior, últimos `60` días).
- **7:** devuelve el movimiento de cualquier mes. La regla del mes en curso solo aplica a 3 y 4.
- **5 y 6:** si un mes no tiene límites guardados, `GET` responde `presupuestos: []`.

## 4. Errores

Forma uniforme `ErrorDTO`.

| Código | HTTP | Cuándo |
|---|---|---|
| `VALIDACION` | 422 | Campo faltante, formato inválido o regla de negocio incumplida. |
| `NO_ENCONTRADO` | 404 | El `id` del movimiento no existe. |
| `FUERA_DE_MES_ACTUAL` | 409 | Editar o eliminar un movimiento que no es del mes en curso. |
| `ERROR_INTERNO` | 500 | Solo en pruebas con `?fallo=`. |

## 5. Fallos simulados

La API simulada acepta, en la URL de la página, `?fallo=movimientos` o `?fallo=presupuesto`. Con el parámetro activo, las llamadas a los endpoints de ese recurso (1–4 y 7, o 5–6) responden `500 ERROR_INTERNO`. Sirve para probar el estado de error y `Reintentar`.

## 6. Datos semilla

- `datos/movimientos.json`: arreglo de `MovimientoDTO` en `2026-10` (mes anterior, solo lectura) y `2026-11` (mes en curso).
- `datos/presupuestos.json`: objeto `{ "YYYY-MM": PresupuestoDTO[] }` para ambos meses.
