# Portafolio Ejecutivo de Calidad de Datos y EDA

**Versión:** 3.0.0 · **Nivel:** 2 · **Cierra:** S17

Un *capstone* es el proyecto que integra lo aprendido en varias secciones. Este cierra S17 y
parte de su You Do, `portfolio_summary`: el mismo contrato, con pruebas que dicen si lo cumples.
*EDA* (análisis exploratorio de datos) es mirar los datos con conteos y sumas antes de sacar
conclusiones.

## Usuario y problema
- **Usuario:** una persona que analiza ventas sintéticas y debe presentar un resumen a alguien
  que no programa.
- **Problema:** llegan un maestro de clientes, `clientes.csv`, y un detalle de transacciones,
  `tx.csv`. Hay que unirlos sin inflar ni perder montos, separar lo que pasó antes y después de
  una fecha de corte, armar una tabla por región y mes, y escribir un memo con límites. El memo
  no afirma causas: solo describe sumas y conteos.

## Qué archivo escribes
- **`STARTER/cp_n2_a.py`** es tu archivo. Ya tiene las funciones declaradas, con su regla y un
  ejemplo en cada docstring, y las constantes.
- **`reference/cp_n2_a.py`** es la solución de referencia. Ábrelo solo para comparar cuando tus
  pruebas pasen. `demo.py` ejecuta esa referencia.
- **`tests/test_demo.py`** prueba tu archivo. Al principio fallan las 12 pruebas, y cada fallo
  dice qué función escribir y qué regla de esta página mirar.

Si ya hiciste el You Do de S17, tu `portfolio_summary` tiene casi todo. Aquí devuelve también
`rows_clientes`, `rows_tx`, `clave_maestro_unica` y `total_tx`, para que el memo pueda mostrar de
dónde sale cada cifra.

## Prerrequisitos
CP-N1-C. S14 (NumPy y cómputo vectorizado), S15 (Pandas: ingesta, selección y tipos) y S16
(Calidad, limpieza y contratos de datos). S17 (Joins, reshape, groupby y cierre analítico) es la
sección que este capstone cierra.

## Secciones que contribuyen
S14, S15, S16, S17

## Datos
`data/generate.py` escribe las dos fuentes. Son fijas, sin azar, y ningún dato es real: los ids
son `C00x` y las regiones son etiquetas de laboratorio.

- **`data/clientes.csv`**: columnas `cliente_id,region`. Tiene 5 clientes; `C005` no tiene
  transacciones.
- **`data/tx.csv`**: columnas `tx_id,cliente_id,fecha,monto`. Tiene 8 transacciones de enero a
  marzo de 2024. `T003` trae el id como ` c002 `, con espacios y en minúscula. `T007` es de
  `C009`, que no está en el maestro.
- El corte es `2024-01-31` y los meses del reporte son `2024-01`, `2024-02` y `2024-03`. Los dos
  están en `data/generate.py` como `CUTOFF` y `MESES`.

## Reglas
Cada regla dice en qué subtema la viste.

1. **`normalizar_ids(serie)`** (S16-T3-A y S17-T1-A). Devuelve el id como texto, sin espacios a
   los lados y en mayúsculas: ` c002 ` → `C002`. Sin este paso, `T003` no encuentra a `C002` y
   sus 45.25 cuentan como venta sin cliente.
2. **`cargar(data_dir)`** (S15-T3-B y S16-T3-A). Devuelve `(clientes, tx)`.
   - Lee todo como texto, con `dtype=str` y `keep_default_na=False`, y comprueba que las columnas
     sean exactamente `cliente_id,region` y `tx_id,cliente_id,fecha,monto`. Si no, `ValueError`.
   - Normaliza `cliente_id` en las dos tablas y la región con `.str.strip().str.title()`.
   - Convierte `fecha` con `pd.to_datetime(..., format="%Y-%m-%d")` y `monto` con
     `pd.to_numeric`, como `float`.
   - Una `fecha` o un `monto` vacíos lanzan `ValueError`. Compruébalo antes de convertir:
     `pd.to_numeric("")` da `NaN` y `pd.to_datetime("")` da `NaT`, sin ningún error.
   - Una fecha como `31/01/2024` o un monto como `"5,00"` lanzan `ValueError`. Un `5,00` sin
     comillas crea una quinta columna, y pandas lanza `ParserError`, que también es un
     `ValueError`.
3. **`portfolio_summary(clientes, tx, cutoff)`** (S17-T1-B, T4-A y T4-B). Devuelve un dict con:
   - `rows_clientes` y `rows_tx`: las filas de cada tabla;
   - `rows_merge`: las filas del *left merge* de clientes con tx, la unión que conserva a todos
     los clientes. Un cliente sin transacciones cuenta una fila;
   - `clave_maestro_unica`: `True` si ningún `cliente_id` se repite en el maestro;
   - `n_huerfanos_left_only`: los clientes sin transacciones, que el merge con
     `indicator=True` marca como `left_only`. Contarlos es un *anti-join*;
   - `total_monto`: la suma de montos del merge, de cualquier fecha;
   - `total_pre_cutoff`: solo las filas con `fecha <= cutoff`. El día del corte cuenta como
     pasado;
   - `leakage_delta`: `total_monto - total_pre_cutoff`. *Leakage* (fuga) es usar datos posteriores
     al corte como si fueran del pasado;
   - `monto_tx_sin_cliente`: los montos de tx cuyo cliente no está en el maestro;
   - `total_tx`: la suma de montos del detalle de tx;
   - `reconciled`: `abs(total_monto + monto_tx_sin_cliente - total_tx) < 1e-9`.

   Los conteos son `int` de Python, y `clave_maestro_unica` y `reconciled` son `bool`. No modifica
   `clientes` ni `tx`.
4. **`monto_por_mes(clientes, tx, meses)`** (S17-T1-B, T2-A, T2-B y T3-A). Devuelve una tabla
   *ancha*: una fila por región, en orden alfabético, y una columna por mes.
   - Une tx con el maestro con `how="inner"` y `validate="many_to_one"`. Un `cliente_id` repetido
     en el maestro lanza `MergeError`, porque duplicaría montos. Las tx sin cliente no tienen
     región y no entran.
   - Usa `pivot_table` con `aggfunc="sum"` explícito: el valor por defecto es la media.
   - Las columnas son, en este orden, `region` y `monto_AAAA-MM` por cada mes de `meses`. Un mes
     sin ventas vale `0.0`. Un mes con ventas que no está en `meses` lanza `ValueError`, para que
     su monto no desaparezca sin aviso.
5. **`memo(summary, cutoff)`** (S17-T4). Devuelve Markdown con cinco secciones: `## Qué medimos`,
   `## Reconciliación`, `## Corte anti-leakage`, `## Límites` y `## Lo que no afirmamos`.
   - Los montos van con dos decimales, y el corte, con su fecha.
   - Si no reconcilia, dice `NO reconcilia` y muestra el total inflado.
   - No usa ninguna palabra de `PALABRAS_CAUSALES`, como `causa` o `debido a`: una suma por región
     no dice por qué una región vende más.
6. **`run(data_dir, out_dir, cutoff, meses)`**. Calcula todo antes de escribir.
   - Si no reconcilia, imprime `ERROR` y devuelve 1 sin publicar nada.
   - Si todo cuadra, escribe en `out_dir` `summary.json` (con `indent=2` y `sort_keys=True`),
     `por_mes.csv` (montos con dos decimales) y `memo.md`, y devuelve 0.
   - Un archivo con otras columnas o tipos lanza `ValueError`, también sin publicar nada.

## Interfaz
`cp_n2_a.run(data_dir, out_dir, cutoff, meses) -> int`. Devuelve 0 si publicó los tres archivos y
1 si no reconcilia. `summary.json` tiene las claves de la regla 3.

Con los datos de `data/`, corte `2024-01-31`:

| Clave | Valor | De dónde sale |
|---|---:|---|
| `rows_merge` | 8 | C001 ×2, C002 ×2, C003 ×2, C004 ×1 y C005 sin tx ×1 |
| `n_huerfanos_left_only` | 1 | C005 |
| `total_monto` | 615.75 | 120.50 + 80.00 + 45.25 + 10.10 + 200.00 + 60.00 + 99.90 |
| `total_pre_cutoff` | 365.75 | 120.50 + 45.25 + 200.00 (T004 es del mismo día del corte) |
| `leakage_delta` | 250.00 | 615.75 − 365.75 |
| `monto_tx_sin_cliente` | 30.00 | T007, de C009 |
| `total_tx` | 645.75 | 615.75 + 30.00 |
| `reconciled` | `True` | 615.75 + 30.00 = 645.75 |

## Criterios de aceptación
- cada `cliente_id` se normaliza antes de unir, en las dos tablas
- un archivo con otras columnas, una fecha o un monto que no convierten detienen la corrida
- el left merge conserva a los clientes sin transacciones y los cuenta en `n_huerfanos_left_only`
- `total_pre_cutoff` usa `fecha <= cutoff`, y `leakage_delta` es lo que queda después del corte
- `reconciled` compara contra el detalle de tx: un maestro con un id repetido da `False`
- la tabla por mes usa `aggfunc="sum"`, conserva cada mes pedido y no pierde meses en silencio
- el memo muestra las cifras y sus límites, y no afirma causas
- repetir la corrida da los mismos tres archivos, byte por byte

## Fallos críticos (P0)
Un fallo crítico invalida la entrega aunque el resto esté bien:
- interpreta una suma o una diferencia como causa;
- no es reproducible: repetir la corrida con los mismos datos cambia algún archivo;
- no tiene memo ejecutivo;
- el memo no dice sus límites, como las ventas sin cliente que quedan fuera del reporte.

## ¿Por qué `cargar` falla en lugar de convertir lo que puede?
S15-T3-A enseña `errors="coerce"`: el valor inválido pasa a `NaN` y se cuenta. Sirve para explorar un
archivo nuevo. Aquí el resultado es una reconciliación, y un monto que se vuelve `NaN` desaparece
de las dos sumas sin aviso. Por eso el contrato prefiere detenerse y decir qué columna falló.

Una celda vacía es el caso que más sorprende: `pd.to_numeric` y `pd.to_datetime` no la tratan como
un error, aunque no pongas `errors="coerce"`. La convierten en `NaN` o `NaT`, y `.sum()` salta los
`NaN`. Por eso `cargar` busca las celdas vacías antes de convertir.

## ¿Por qué `reconciled` no compara `total_monto` con `total_tx`?
Porque el left merge parte del maestro, y una transacción sin cliente, como `T007`, no entra.
`total_monto` es 30.00 menor que `total_tx` aunque todo esté bien. Esa diferencia se suma aparte,
en `monto_tx_sin_cliente`, y entonces las cuentas cuadran.

## Limitaciones
Procesamiento local de dos archivos pequeños, sin base de datos. El reporte por región deja fuera
las ventas sin cliente, y el memo lo dice. Las regiones son etiquetas de laboratorio: las sumas no
describen ningún mercado real.

## Remediación
- Si `reconciled` sale `False`, mira `clave_maestro_unica`: un id repetido en el maestro duplica
  sus montos en el merge.
- Si `monto_tx_sin_cliente` es mayor de lo esperado, revisa que normalices los ids: ` c002 ` no
  es `C002`.
- Si `monto_por_mes` da medias en lugar de sumas, revisa que `aggfunc` diga `"sum"`.
