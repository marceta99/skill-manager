import { useEffect, useRef } from 'react'
import { Slice, fruitFor } from './fruits.jsx'

const gravity = 2600
const bounce = 0.45

// Moves the bodies by one time step. A body is { x, y, speedX, speedY, angle, radius, held }.
function step(bodies, width, height, seconds) {
  for (const body of bodies) {
    if (body.held) continue
    body.speedY += gravity * seconds
    body.x += body.speedX * seconds
    body.y += body.speedY * seconds
  }
  for (let round = 0; round < 6; round++) {
    for (let first = 0; first < bodies.length; first++) {
      for (let second = first + 1; second < bodies.length; second++) collide(bodies[first], bodies[second])
    }
    for (const body of bodies) keepInside(body, width, height)
  }
  for (const body of bodies) {
    body.speedX *= 0.994
    body.angle += (body.speedX / body.radius) * seconds
  }
}

function collide(first, second) {
  const [distanceX, distanceY] = [second.x - first.x, second.y - first.y]
  const distance = Math.hypot(distanceX, distanceY) || 0.01
  const overlap = first.radius + second.radius - distance
  if (overlap <= 0) return
  const [normalX, normalY] = [distanceX / distance, distanceY / distance]
  const firstShare = first.held ? 0 : second.held ? 1 : 0.5
  first.x -= normalX * overlap * firstShare
  first.y -= normalY * overlap * firstShare
  second.x += normalX * overlap * (1 - firstShare)
  second.y += normalY * overlap * (1 - firstShare)
  const approach = (first.speedX - second.speedX) * normalX + (first.speedY - second.speedY) * normalY
  if (approach <= 0) return
  const push = approach * (approach > 90 ? 1 + bounce : 1)
  first.speedX -= normalX * push * firstShare
  first.speedY -= normalY * push * firstShare
  second.speedX += normalX * push * (1 - firstShare)
  second.speedY += normalY * push * (1 - firstShare)
}

function keepInside(body, width, height) {
  const { radius } = body
  if (body.x < radius) { body.x = radius; body.speedX = Math.abs(body.speedX) * bounce }
  if (body.x > width - radius) { body.x = width - radius; body.speedX = -Math.abs(body.speedX) * bounce }
  if (body.y > height - radius) {
    body.y = height - radius
    body.speedY = body.speedY > 90 ? -body.speedY * bounce : 0
    body.speedX *= 0.995
  }
}

// Fruit you can throw around. A click opens the skill. The cards below do the same for keyboards and screen readers.
export function FruitBowl({ skills, onOpen }) {
  const bowl = useRef(null)
  const wake = useRef(() => {})
  const bodies = useRef([])
  const names = skills.map(({ name }) => name).join()

  useEffect(() => {
    const element = bowl.current
    const pieces = [...element.children]
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let [frame, previous, quietFrames, visible] = [0, 0, 0, true]
    let { clientWidth: width, clientHeight: height } = element

    const radiusFor = (index) => Math.min(96, Math.max(34, Math.sqrt((width * height) / pieces.length) * 0.29)) * (0.82 + (index % 3) * 0.17)
    bodies.current = pieces.map((_, index) => ({
      radius: radiusFor(index),
      x: width * ((index * 0.618 + 0.12) % 1),
      y: -120 - index * 150,
      speedX: (index % 2 ? 1 : -1) * 160, speedY: 0, angle: index, held: false,
    }))

    const draw = () => bodies.current.forEach(({ x, y, angle, radius }, index) => {
      pieces[index].style.width = `${radius * 2}px`
      pieces[index].style.transform = `translate(${x - radius}px, ${y - radius}px) rotate(${angle}rad)`
    })
    const tick = (now) => {
      const seconds = Math.min((now - previous) / 1000, 1 / 30)
      previous = now
      step(bodies.current, width, height, seconds / 2)
      step(bodies.current, width, height, seconds / 2)
      draw()
      const moving = bodies.current.some(({ speedX, speedY, held }) => held || Math.hypot(speedX, speedY) > 30)
      quietFrames = moving ? 0 : quietFrames + 1
      frame = visible && quietFrames < 60 ? requestAnimationFrame(tick) : 0
    }
    wake.current = () => {
      quietFrames = 0
      if (frame || !visible) return
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const settle = () => { for (let count = 0; count < 1500; count++) step(bodies.current, width, height, 1 / 120); draw() }
    const resize = new ResizeObserver(() => {
      width = element.clientWidth
      height = element.clientHeight
      bodies.current.forEach((body, index) => { body.radius = radiusFor(index) })
      if (calm) settle()
      else wake.current()
    })
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !calm) wake.current()
    })
    resize.observe(element)
    view.observe(element)
    return () => { cancelAnimationFrame(frame); resize.disconnect(); view.disconnect(); wake.current = () => {} }
  }, [names])

  function grab(event, index, skill) {
    if (event.button !== 0) return
    const piece = event.currentTarget
    const body = bodies.current[index]
    const start = { x: event.clientX, y: event.clientY }
    const box = bowl.current.getBoundingClientRect()
    const offset = { x: body.x - (start.x - box.left), y: body.y - (start.y - box.top) }
    let [last, moved] = [{ ...start, time: event.timeStamp }, false]
    piece.setPointerCapture(event.pointerId)

    const move = ({ clientX, clientY, timeStamp }) => {
      if (Math.hypot(clientX - start.x, clientY - start.y) > 6) moved = true
      if (!moved) return
      body.held = true
      const seconds = Math.max((timeStamp - last.time) / 1000, 1 / 240)
      const limit = (speed) => Math.max(-2600, Math.min(2600, speed))
      body.speedX = limit((clientX - last.x) / seconds)
      body.speedY = limit((clientY - last.y) / seconds)
      body.x = clientX - box.left + offset.x
      body.y = clientY - box.top + offset.y
      last = { x: clientX, y: clientY, time: timeStamp }
      wake.current()
    }
    const drop = ({ type }) => {
      body.held = false
      piece.removeEventListener('pointermove', move)
      piece.removeEventListener('pointerup', drop)
      piece.removeEventListener('pointercancel', drop)
      wake.current()
      if (type === 'pointerup' && !moved) onOpen(skill.name, piece)
    }
    piece.addEventListener('pointermove', move)
    piece.addEventListener('pointerup', drop)
    piece.addEventListener('pointercancel', drop)
  }

  return (
    <div className="bowl" ref={bowl} aria-hidden="true">
      {skills.map((skill, index) => (
        <div className="piece" key={skill.name} title={skill.name} onPointerDown={(event) => grab(event, index, skill)}>
          <Slice fruit={fruitFor(skill.index)} />
        </div>
      ))}
    </div>
  )
}
