import { Link } from 'react-router'
import { CabecalhoPublico } from '../components/CabecalhoPublico'
import { Cartao } from '../components/ui'
import { TEXTO_TERMOS_USO, VERSAO_DOCUMENTOS } from '../data/documentosLegais'

export function TermosUso() {
  return (
    <div className="min-h-full">
      <CabecalhoPublico />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        <Cartao className="px-6 py-10 sm:px-12 sm:py-14">
          <span className="rounded-full border border-borda px-3 py-1 text-xs text-suave">{VERSAO_DOCUMENTOS}</span>
          <h1 className="titulo mt-4 text-4xl sm:text-5xl">Termos de Uso</h1>
          <p className="mt-2 text-zinc-300">Regras de utilização da plataforma caisUp.</p>

          <div className="mt-8 space-y-6 text-zinc-300 leading-relaxed">
            {TEXTO_TERMOS_USO.map((item) => (
              <section key={item.titulo} className="space-y-2">
                <h2 className="text-lg font-semibold text-white">{item.titulo}</h2>
                <p>{item.conteudo}</p>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-6 border-t border-borda pt-6 text-sm">
            <Link to="/privacidade" className="font-semibold text-lima hover:underline">
              Ler Política de Privacidade (LGPD) →
            </Link>
            <Link to="/cadastro" className="text-suave hover:text-white">
              Voltar ao cadastro
            </Link>
          </div>
        </Cartao>
      </main>
    </div>
  )
}