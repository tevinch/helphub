import { createSignal } from "solid-js"

export function Counter(label) {
  const [count, setCount] = createSignal(0)
  return (
    <button onClick={() => setCount(n => n + 1)}>
      {label} <span>{count()}</span>
    </button>
  )
}
