import { Handles } from './handles'

// ponto entre o casal: a linha do casal passa por ele e as dos filhos saem dele
export default function UniaoNode({ data }) {
  return (
    <>
      <Handles horizontal={data.horizontal} base antes depois />
      <div className="no-uniao" />
    </>
  )
}
