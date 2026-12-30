import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, move, serialize, room, door } from '../resources/planner/geometry.ts'

const cases = [
    ['left', 10, 100, 5, 100, 'wall'],
    ['right', 330, 240, 335, 240, 'wall'],
    ['top', 180, 300, 180, 305, 'wall'],
    ['bottom', 110, 10, 110, 5, 'wall'],
    ['door', 250, 80, 250, 75, 'door'],
    ['furniture', 260, 160, 255, 160, 'furniture'],
] as const

for (const [name, x, y, badX, badY, reason] of cases) {
    test(name + ' boundary and one step inside', () => {
        const accepted = move(initial, 1, { x, y })
        assert.equal(accepted.error, null)
        assert.deepEqual(accepted.layout[1], { ...initial[1], x, y })
        const rejected = move(accepted.layout, 1, { x: badX, y: badY })
        assert.equal(rejected.error, reason)
        assert.equal(rejected.layout, accepted.layout)
    })
}

test('export uses the final room coordinates', () => {
    const { layout } = move(initial, 0, { x: 10, y: 10 })
    assert.deepEqual(JSON.parse(serialize(layout)), { room, openings: [door], furniture: layout })
})
