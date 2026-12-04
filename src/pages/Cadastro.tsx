import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Balao } from '../components/Balao'
import { CabecalhoPublico } from '../components/CabecalhoPublico'
import { CamposInvestidor, CamposStartup } from '../components/CamposPerfil'
import { Botao, Campo, Cartao } from '../components/ui'
import { useAuth } from '../contexts/auth'
import type { DadosCadastro, Papel } from '../types'
import { TEXTO_POLITICA_PRIVACIDADE, TEXTO_TERMOS_USO, VERSAO_DOCUMENTOS } from '../data/documentosLegais'

const vazio: Record<Papel, DadosCadastro> = {
  startup: {
    papel: 'startup',
    nome: '',
    email: '',
    senha: '',
    localizacao: '',
    descricao: '',
    segmento: 'Fintech',
    estagio: 'Ideação',
    composicaoEquipe: '',
    mercado: '',
    modeloNegocio: '',
    valorInvestimento: 0,
    participacaoOferecida: 0,
    aceiteTermos: false,
  },
  investidor: {
    papel: 'investidor',
    nome: '',
    email: '',
    senha: '',
    localizacao: '',
    tese: '',
    segmentosInteresse: [],
    estagiosPreferidos: [],
    investimentoMinimo: 0,
    investimentoMaximo: 0,
    aceiteTermos: false,
  },
}

function Progresso({ etapa }: { etapa: 1 | 2 }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-5" aria-label={`Etapa ${etapa} de 2`}>
      <span className="h-1.5 rounded-full bg-(--acento)" />
      <span className={`h-1.5 rounded-full ${etapa === 2 ? 'bg-(--acento)' : 'bg-white/15'}`} />
    </div>
  )
}

export function Cadastro() {
  const [documentoModal, setDocumentoModal] = useState<'termos' | 'privacidade' | null>(null)
  const { usuario, cadastrar } = useAuth()
  const [params, setParams] = useSearchParams()
  const papelUrl = params.get('papel')
  const papel: Papel | null = papelUrl === 'startup' || papelUrl === 'investidor' ? papelUrl : null

  const [dados, setDados] = useState<DadosCadastro | null>(papel ? vazio[papel] : null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  if (usuario) return <Navigate to="/dashboard" replace />

  const escolher = (p: Papel | null) => {
    setParams(p ? { papel: p } : {})
    setDados(p ? vazio[p] : null)
  }
  const mudar = (campos: Partial<DadosCadastro>) => setDados((d) => ({ ...d, ...campos }) as DadosCadastro)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!dados) return

    if (!dados.aceiteTermos) {
      setErro('Você precisa aceitar os Termos de Uso e a Política de Privacidade (LGPD) para se cadastrar.')
      return
    }

    if (dados.papel === 'investidor' && dados.segmentosInteresse.length === 0) {
      setErro('Escolha pelo menos um segmento de interesse.')
      return
    }
    setErro('')
    setCarregando(true)
    try {
      await cadastrar(dados)
    } catch (err) {
      setErro((err as Error).message)
      setCarregando(false)
    }
  }

  return (
    <div className="min-h-full">
      <CabecalhoPublico />
      <main className="px-5 py-12 sm:py-20" data-papel={dados?.papel ?? 'investidor'}>
        <Cartao className="mx-auto max-w-2xl px-6 py-10 sm:px-12 sm:py-14">
          <h1 className="titulo text-5xl sm:text-6xl">Criar conta</h1>

          {!dados ? (
            <>
              <p className="mt-2 text-zinc-300">Primeiro, como você quer usar o caisUp?</p>
              <Progresso etapa={1} />
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                <button type="button" onClick={() => escolher('investidor')} className="text-left">
                  <Balao className="h-full bg-rosa px-8 py-8 text-zinc-950 transition hover:brightness-110">
                    <p className="text-2xl font-bold">
                      sou <span className="titulo">INVESTIDOR</span>
                    </p>
                    <p className="mt-3">Descubra negócios alinhados ao que você procura.</p>
                  </Balao>
                </button>
                <button type="button" onClick={() => escolher('startup')} className="text-left">
                  <Balao className="h-full bg-lima px-8 py-8 text-zinc-950 transition hover:brightness-110">
                    <p className="text-2xl font-bold">
                      sou <span className="titulo">STARTUP</span>
                    </p>
                    <p className="mt-3">Encontre quem pode levar sua ideia mais longe.</p>
                  </Balao>
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-zinc-300">
                {dados.papel === 'startup'
                  ? 'Agora, conte mais sobre sua startup.'
                  : 'Agora, conte mais sobre sua tese de investimento.'}
              </p>
              <Progresso etapa={2} />

              <form onSubmit={enviar} className="mt-10 space-y-6">
                <Campo
                  label={dados.papel === 'startup' ? 'Nome da startup' : 'Nome'}
                  placeholder={dados.papel === 'startup' ? 'Ex.: MaréFintech' : 'Seu nome'}
                  required
                  value={dados.nome}
                  onChange={(e) => mudar({ nome: e.target.value })}
                />
                <Campo
                  label="E-mail"
                  type="email"
                  autoComplete="email"
                  placeholder={dados.papel === 'startup' ? 'contato@suastartup.com' : 'voce@gmail.com'}
                  required
                  value={dados.email}
                  onChange={(e) => mudar({ email: e.target.value })}
                />
                <Campo
                  label="Senha"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Crie uma senha"
                  minLength={6}
                  required
                  value={dados.senha}
                  onChange={(e) => mudar({ senha: e.target.value })}
                />

                {dados.papel === 'startup' ? (
                  <CamposStartup dados={dados} mudar={mudar} />
                ) : (
                  <CamposInvestidor dados={dados} mudar={mudar} />
                )}

                {/* ======= CHECKBOX DE ACEITE LGPD AQUI ======= */}
                <div className="space-y-2 pt-2">
  <label className="flex items-start gap-3 text-sm text-zinc-300 cursor-pointer">
    <input
      type="checkbox"
      required
      checked={dados.aceiteTermos || false}
      onChange={(e) => mudar({ aceiteTermos: e.target.checked })}
      className="mt-1 size-4 rounded border-borda bg-zinc-900 text-(--acento) focus:ring-0 cursor-pointer"
    />
    <span>
      Li e concordo com os{' '}
      <button
        type="button"
        onClick={() => setDocumentoModal('termos')}
        className="font-semibold underline hover:text-white"
      >
        Termos de Uso
      </button>{' '}
      e a{' '}
      <button
        type="button"
        onClick={() => setDocumentoModal('privacidade')}
        className="font-semibold underline hover:text-white"
      >
        Política de Privacidade (LGPD)
      </button>
      , autorizando o tratamento dos meus dados pessoais para fins de matchmaking na plataforma.
    </span>
  </label>
</div>

{documentoModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
    <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-borda bg-superficie shadow-2xl">
      <div className="flex items-center justify-between border-b border-borda px-6 py-4">
        <div>
          <h2 className="titulo text-2xl text-white">
            {documentoModal === 'termos' ? 'Termos de Uso' : 'Política de Privacidade (LGPD)'}
          </h2>
          <p className="text-xs text-suave">{VERSAO_DOCUMENTOS}</p>
        </div>
        <button
          type="button"
          onClick={() => setDocumentoModal(null)}
          className="text-xl text-suave hover:text-white"
          aria-label="Fechar documento"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm leading-relaxed text-zinc-300">
        {(documentoModal === 'termos' ? TEXTO_TERMOS_USO : TEXTO_POLITICA_PRIVACIDADE).map((secao) => (
          <div key={secao.titulo}>
            <h3 className="font-semibold text-white">{secao.titulo}</h3>
            <p className="mt-1">{secao.conteudo}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 border-t border-borda px-6 py-4">
        <Botao type="button" variante="contorno" onClick={() => setDocumentoModal(null)}>
          Fechar
        </Botao>
        <Botao
          type="button"
          onClick={() => {
            mudar({ aceiteTermos: true })
            setDocumentoModal(null)
          }}
        >
          Li e concordo
        </Botao>
      </div>
    </div>
  </div>
)}
                {/* =========================================== */}

                {erro && <p className="text-sm text-rosa">{erro}</p>}

                {/* DIV DOS BOTÕES */}
                <div className="flex gap-4 pt-4">
                  <Botao type="button" variante="contorno" className="px-10" onClick={() => escolher(null)}>
                    Voltar
                  </Botao>
                  <Botao type="submit" className="flex-1 py-3.5 text-lg" disabled={carregando}>
                    {carregando ? 'Criando…' : 'Criar minha conta'}
                  </Botao>
                </div>
              </form>
            </>
          )}

          <p className="mt-8 text-center text-zinc-300">
            Já tem conta?
            <Link to="/login" className="ml-3 font-semibold text-white hover:underline">
              Entrar
            </Link>
          </p>
        </Cartao>
      </main>
    </div>
  )
}
