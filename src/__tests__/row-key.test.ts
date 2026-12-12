/**
 * `data-row-key`: la clave de la fila que el nodo muestra AHORA.
 *
 * El pool recicla nodos por posición, y la clave no es de la posición sino de la
 * fila. Cada vez que otra fila ocupa la misma posición —otro orden, otra página,
 * una fila menos— el atributo tiene que cambiar con ella; si no, quien resuelva
 * un clic por la clave abre la fila que estaba antes.
 *
 * Lo que llega desde el servidor a ocupar el lugar de su marcador está en
 * `server-rows.test.ts`, y lo que corre la agrupación, en `grouping.test.ts`.
 */

import { describe, expect, it } from 'vitest'
import { createPoolFixture, makeRows } from './harness'
import type { DemoRow } from './harness'

/** La fila pintada en una posición: su texto y la clave de su nodo. */
function painted(fixture: ReturnType<typeof createPoolFixture>, rowIndex: number) {
  const cell = fixture.pool.getCellElement(rowIndex, 'name')
  return { name: cell?.textContent, key: cell?.closest<HTMLElement>('.dt-row')?.dataset.rowKey }
}

function expected(row: DemoRow | undefined) {
  return { name: row?.name, key: row === undefined ? undefined : String(row.id) }
}

describe('data-row-key sigue a la fila, no a la posición', () => {
  it('cambia cuando otro orden deja otra fila en la misma posición', () => {
    const rows = makeRows(20)
    const fixture = createPoolFixture({ rows, visibleRows: 10 })
    fixture.paint()
    expect(painted(fixture, 0)).toEqual(expected(rows[0]))

    const reversed = [...rows].reverse()
    fixture.paint({ rows: reversed })

    for (const index of [0, 4, 9]) {
      expect(painted(fixture, index)).toEqual(expected(reversed[index]))
    }

    fixture.destroy()
  })

  it('cambia cuando se quita una fila y las de abajo suben', () => {
    const rows = makeRows(20)
    const fixture = createPoolFixture({ rows, visibleRows: 10 })
    fixture.paint()

    const withoutFirst = rows.slice(1)
    fixture.paint({ rows: withoutFirst })

    expect(painted(fixture, 0)).toEqual(expected(withoutFirst[0]))
    expect(painted(fixture, 9)).toEqual(expected(withoutFirst[9]))

    fixture.destroy()
  })
})
