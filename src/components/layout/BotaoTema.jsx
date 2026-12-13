import { useEffect, useState } from 'react'

const ICONE = { sistema: '◐', claro: '☀', escuro: '☾' }
const ROTULO = { sistema: 'Sistema', claro: 'Claro', escuro: 'Escuro' }
const PROXIMO = { sistema: 'claro', claro: 'escuro', escuro: 'sistema' }

function temaGuardado() {
  try {
    const t = localStorage.getItem('tema')
    return Object.hasOwn(PROXIMO, t) ? t : 'sistema'
  } catch {
    return 'sistema'
  }
}

// a mesma regra do script em index.html, que aplica o tema antes do React carregar
export default function BotaoTema() {
  const [tema, setTema] = useState(temaGuardado)

  useEffect(() => {
    const sistemaEscuro = matchMedia('(prefers-color-scheme: dark)')
    const aplicar = () => {
      const escuro = tema === 'escuro' || (tema === 'sistema' && sistemaEscuro.matches)
      document.documentElement.dataset.theme = escuro ? 'dark' : 'light'
    }
    aplicar()
    sistemaEscuro.addEventListener('change', aplicar)
    return () => sistemaEscuro.removeEventListener('change', aplicar)
  }, [tema])

  function alternar() {
    const novo = PROXIMO[tema]
    setTema(novo)
    try {
      localStorage.setItem('tema', novo)
    } catch {
      // armazenamento bloqueado: o tema vale até fechar a página (TEM-09)
    }
  }

  return (
    <button type="button" className="nav-tema" onClick={alternar} aria-label={`Tema: ${ROTULO[tema]}`} title={`Tema: ${ROTULO[tema]}`}>
      {ICONE[tema]}
    </button>
  )
}
