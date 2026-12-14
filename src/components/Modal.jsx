import { useEffect, useRef } from 'react'

// <dialog> nativo: foco preso, Esc fecha e leitor de tela já sabem lidar
export default function Modal({ titulo, onClose, className, children }) {
  const ref = useRef(null)
  useEffect(() => ref.current.showModal(), [])
  return (
    <dialog ref={ref} className={className ? `modal ${className}` : 'modal'} onClose={onClose} aria-label={titulo}>
      <h2>{titulo}</h2>
      {children}
    </dialog>
  )
}
