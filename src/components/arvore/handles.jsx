import { Handle, Position } from '@xyflow/react'

// topo/base: gerações (pai -> filho); antes/depois: lados do casal.
// No modo horizontal tudo gira 90°.
export function Handles({ horizontal, topo, base, antes, depois }) {
  const P = horizontal
    ? { topo: Position.Left, base: Position.Right, antes: Position.Top, depois: Position.Bottom }
    : { topo: Position.Top, base: Position.Bottom, antes: Position.Left, depois: Position.Right }
  return (
    <>
      {topo && <Handle id="topo" type="target" position={P.topo} isConnectable={false} />}
      {base && <Handle id="base" type="source" position={P.base} isConnectable={false} />}
      {antes && <Handle id="antes" type="target" position={P.antes} isConnectable={false} />}
      {depois && <Handle id="depois" type="source" position={P.depois} isConnectable={false} />}
    </>
  )
}
