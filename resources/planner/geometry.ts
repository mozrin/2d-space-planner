export const room = { width: 420, height: 360, grid: 5, unit: 'cm' }
export const door = { x: 390, y: 0, radius: 90, swing: 'inward-left' }
export const clearance = { wall: 10, door: 10, furniture: 30 }
export type Point = { x: number; y: number }
export const size = { width: 80, height: 50 }
export const initial = [
    { id: '6c7cf436-37ab-41be-b1c5-6ee2ab0cf865', ...size, x: 150, y: 160 },
    { id: '60de115d-4319-4460-9f10-225dbeaa0b63', ...size, x: 260, y: 160 },
]
export type Layout = typeof initial

export function violation(point: Point, other: Point) {
    const { x, y } = point
    const right = x + size.width
    const top = y + size.height
    if (Math.min(x, y, room.width - right, room.height - top) < clearance.wall) {
        return 'wall'
    }
    // Within the room, the swept sector lies above and to the left of the hinge.
    if (Math.hypot(Math.max(0, door.x - right), y) < door.radius + clearance.door) {
        return 'door'
    }
    const dx = Math.max(0, Math.abs(x - other.x) - size.width)
    const dy = Math.max(0, Math.abs(y - other.y) - size.height)
    if (Math.hypot(dx, dy) < clearance.furniture) {
        return 'furniture'
    }
    return null
}

export function move(layout: Layout, index: number, point: Point) {
    const error = violation(point, layout[1 - index])
    if (error || (layout[index].x === point.x && layout[index].y === point.y)) {
        return { layout, error }
    }
    return {
        layout: layout.map((piece, i) => i === index ? { ...piece, ...point } : piece),
        error,
    }
}

export function serialize(layout: Layout) {
    return JSON.stringify({ room, openings: [door], furniture: layout }, null, 2)
}
