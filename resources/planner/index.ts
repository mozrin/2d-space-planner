import { initial, move, room, serialize, type Layout, type Point } from './geometry.ts'

const board = document.querySelector<SVGSVGElement>('#room')!
const pieces = document.querySelector<SVGGElement>('#pieces')!
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.piece'))
const status = document.getElementById('status')!
const position = document.getElementById('position')!
const undo = document.querySelector<HTMLButtonElement>('#undo')!
const redo = document.querySelector<HTMLButtonElement>('#redo')!
const labels = JSON.parse(document.getElementById('labels')!.textContent!)
const past: Layout[] = []
const future: Layout[] = []
let layout = initial
let selected = 1
let drag: { pointer: number; offset: Point } | undefined

const shapes = initial.map((piece, index) => {
    const shape = document.createElementNS(board.namespaceURI, 'g') as SVGGElement
    shape.setAttribute('data-id', piece.id)
    shape.setAttribute('tabindex', '0')
    shape.setAttribute('role', 'button')
    shape.setAttribute('aria-label', index ? labels.blue : labels.oak)
    shape.innerHTML = `<rect width="80" height="50" rx="3" fill="${index ? '#527a96' : '#d6a56a'}" stroke="#183751"/>
        <path d="M4 8H76M4 42H76M8 8V42M72 8V42" fill="none" stroke="#fff" opacity=".45"/>
        <text x="40" y="29" font-size="11" font-weight="600" text-anchor="middle" fill="${index ? '#fff' : '#263342'}">80 × 50</text>`
    pieces.append(shape)
    return shape
})

function render() {
    layout.forEach((piece, i) => {
        shapes[i].setAttribute('transform', `translate(${piece.x} ${room.height - piece.y - piece.height})`)
        shapes[i].setAttribute('aria-pressed', String(selected === i))
        buttons[i].setAttribute('aria-pressed', String(selected === i))
    })
    const { x, y } = layout[selected]
    position.textContent = `X ${x} · Y ${y}`
    undo.disabled = !past.length
    redo.disabled = !future.length
}

function message(text: string, invalid = false) {
    status.textContent = text
    status.classList.toggle('invalid', invalid)
}

function apply(point: Point) {
    const result = move(layout, selected, point)
    if (result.error) {
        message(labels[result.error === 'furniture' ? 'spacing' : result.error], true)
        render()
        return
    }
    if (result.layout !== layout) {
        past.push(layout)
        future.length = 0
        layout = result.layout
    }
    message(labels.accepted)
    render()
}

function coords(event: PointerEvent) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM()!.inverse())
    return { x: point.x, y: room.height - point.y }
}

function target(event: PointerEvent) {
    const point = coords(event)
    const snap = (value: number) => Math.round(value / room.grid) * room.grid
    return { x: snap(point.x - drag!.offset.x), y: snap(point.y - drag!.offset.y) }
}

shapes.forEach((shape, i) => {
    const select = () => {
        selected = i
        message(labels.hint)
        render()
    }
    buttons[i].onclick = select
    shape.onfocus = select
    shape.onpointerdown = event => {
        if (drag || event.button !== 0) {
            return
        }
        select()
        shape.focus({ preventScroll: true })
        const point = coords(event)
        drag = { pointer: event.pointerId, offset: { x: point.x - layout[i].x, y: point.y - layout[i].y } }
        shape.setPointerCapture(event.pointerId)
    }
    shape.onpointermove = event => {
        if (drag?.pointer !== event.pointerId) {
            return
        }
        const point = target(event)
        const piece = layout[i]
        shape.setAttribute('transform', `translate(${point.x} ${room.height - point.y - piece.height})`)
        const error = move(layout, i, point).error
        shape.classList.toggle('invalid', !!error)
        message(error ? labels[error === 'furniture' ? 'spacing' : error] : labels.accepted, !!error)
    }
    shape.onpointerup = event => {
        if (drag?.pointer === event.pointerId) {
            const point = target(event)
            drag = undefined
            shape.classList.remove('invalid')
            apply(point)
        }
    }
    shape.onlostpointercapture = event => {
        if (drag?.pointer === event.pointerId) {
            drag = undefined
            shape.classList.remove('invalid')
            message(labels.hint)
            render()
        }
    }
})

document.addEventListener('keydown', event => {
    if (drag || event.ctrlKey || event.metaKey || event.altKey) {
        return
    }
    const directions: Record<string, number[]> = {
        ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    }
    const direction = directions[event.key]
    if (direction) {
        event.preventDefault()
        const piece = layout[selected]
        apply({ x: piece.x + direction[0] * room.grid, y: piece.y + direction[1] * room.grid })
    }
})

function restore(from: Layout[], to: Layout[]) {
    if (from.length) {
        to.push(layout)
        layout = from.pop()!
        message(labels.hint)
        render()
    }
}
undo.onclick = () => restore(past, future)
redo.onclick = () => restore(future, past)
document.getElementById('reset')!.onclick = () => {
    if (layout !== initial) {
        past.push(layout)
        future.length = 0
        layout = initial
    }
    message(labels.hint)
    render()
}

function download(extension: string, type: string, data: string) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], { type }))
    link.download = 'room.' + extension
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
document.getElementById('json')!.onclick = () => download('json', 'application/json', serialize(layout))
document.getElementById('svg')!.onclick = () => {
    const copy = board.cloneNode(true) as SVGSVGElement
    copy.setAttribute('width', '480')
    copy.setAttribute('height', '418')
    copy.setAttribute('font-family', 'sans-serif')
    copy.querySelectorAll('g[data-id]').forEach((shape, i) => {
        const piece = layout[i]
        shape.setAttribute('transform', `translate(${piece.x} ${room.height - piece.y - piece.height})`)
    })
    download('svg', 'image/svg+xml', new XMLSerializer().serializeToString(copy))
}
render()
