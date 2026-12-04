import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router'
import { CabecalhoPagina } from '../components/CabecalhoPagina'
import { CamposInvestidor, CamposStartup } from '../components/CamposPerfil'
import { FotoPerfil } from '../components/FotoPerfil'
import { Botao, Campo, Cartao } from '../components/ui'
import { useAuth } from '../contexts/auth'
import * as api from '../services/api'
import type { Perfil as TPerfil } from '../types'

const TAMANHO_FOTO = 400 // px — reduzida antes de salvar para não pesar no armazenamento

/** Lê a imagem escolhida e devolve uma versão quadrada reduzida em data URL. */
function redimensionar(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const lado = Math.min(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = TAMANHO_FOTO
      canvas
        .getContext('2d')!
        .drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, TAMANHO_FOTO, TAMANHO_FOTO)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(arquivo)
  })
}

export function Perfil() {
  const { usuario, atualizar, sair } = useAuth()
  const [dados, setDados] = useState<TPerfil | null>(usuario)
  const [status, setStatus] = useState<'' | 'salvando' | 'salvo'>('')
  const [erroPerfil, setErroPerfil] = useState('')
  const inputFoto = useRef<HTMLInputElement>(null)

  // Estados de Governança e Direitos do Titular (LGPD)
  const [consentimentos, setConsentimentos] = useState<api.RegistroConsentimento[]>([])
  const [carregandoLgpd, setCarregandoLgpd] = useState(false)
  const [erroLgpd, setErroLgpd] = useState('')
  const [confirmacaoLgpd, setConfirmacaoLgpd] = useState<'revogar' | 'excluir' | null>(null)

  useEffect(() => {
    if (!usuario) return
    api
      .listarConsentimentos()
      .then(setConsentimentos)
      .catch(() => {})
  }, [usuario])

  if (!dados) return null

  const mudar = (campos: Partial<TPerfil>) => {
    setDados((d) => ({ ...d, ...campos }) as TPerfil)
    setStatus('')
    setErroPerfil('')
  }

  async function escolherFoto(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (arquivo) mudar({ foto: await redimensionar(arquivo) })
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!dados) return
    setErroPerfil('')
    setStatus('salvando')
    try {
      await atualizar(dados)
      setStatus('salvo')
    } catch (err) {
      setErroPerfil((err as Error).message || 'Não foi possível salvar as alterações.')
      setStatus('')
    }
  }

  async function baixarMeusDados() {
    if (!dados) return
    setErroLgpd('')
    setCarregandoLgpd(true)
    try {
      const pacote = await api.exportarDadosLGPD()
      const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `caisup-dados-lgpd-${dados.id.slice(0, 8)}.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setErroLgpd((err as Error).message || 'Erro ao exportar seus dados pessoais.')
    } finally {
      setCarregandoLgpd(false)
    }
  }

  async function confirmarAcaoLgpd() {
    if (!confirmacaoLgpd) return
    setErroLgpd('')
    setCarregandoLgpd(true)
    try {
      if (confirmacaoLgpd === 'revogar') {
        await api.revogarConsentimentoLGPD()
      } else {
        await api.excluirContaLGPD()
      }
      sair()
    } catch (err) {
      setErroLgpd((err as Error).message || 'Erro ao processar solicitação de privacidade.')
      setCarregandoLgpd(false)
      setConfirmacaoLgpd(null)
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Meu perfil" subtitulo="Mantenha suas informações atualizadas para melhores conexões." />

      <Cartao className="mx-auto max-w-2xl px-6 py-10 sm:px-14 sm:py-14">
        <div className="flex justify-end mb-8 -mt-2">
          <Link
            to={`/perfil/${dados.id}`}
            target="_blank"
            className="text-sm font-semibold text-(--acento) hover:underline transition-all flex items-center gap-2"
          >
            Visualizar como observador ↗
          </Link>
        </div>

        <form onSubmit={salvar} className="space-y-6">
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            {/* No design a foto do perfil é sempre redonda, inclusive o logo da startup */}
            <div className="overflow-hidden rounded-full bg-white">
              <FotoPerfil perfil={{ ...dados, papel: 'investidor' }} tamanho="xl" />
            </div>
            <div className="space-y-3">
              <Botao type="button" variante="contorno" onClick={() => inputFoto.current?.click()}>
                Enviar nova foto
              </Botao>
              <p className="text-sm leading-relaxed text-suave">
                Recomendamos no mínimo 800×800 px.
                <br />
                Formatos aceitos: JPG ou PNG.
              </p>
              <input
                ref={inputFoto}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={escolherFoto}
              />
            </div>
          </div>

          <Campo label="Nome" required value={dados.nome} onChange={(e) => mudar({ nome: e.target.value })} />

          {dados.papel === 'startup' ? (
            <CamposStartup dados={dados} mudar={mudar} />
          ) : (
            <CamposInvestidor dados={dados} mudar={mudar} />
          )}

          {erroPerfil && <p className="text-sm text-rosa text-center">{erroPerfil}</p>}

          <div className="flex flex-col items-center gap-3 pt-6">
            <Botao type="submit" className="w-full max-w-sm py-3.5 text-lg" disabled={status === 'salvando'}>
              {status === 'salvando' ? 'Salvando…' : 'Salvar alterações'}
            </Botao>
            {status === 'salvo' && <p className="text-sm text-(--acento)">Alterações salvas!</p>}
          </div>
        </form>
      </Cartao>

      {/* Seção de Governança, Transparência e Direitos do Titular (LGPD - Art. 18) */}
      <Cartao className="mx-auto mt-8 max-w-2xl px-6 py-8 sm:px-14 sm:py-10">
        <h2 className="titulo text-2xl sm:text-3xl">Privacidade e Dados (LGPD)</h2>
        <p className="mt-1.5 text-sm text-suave">
          Consulte seus registros de consentimento e exerça seus direitos como titular (Lei nº 13.709/2018).
        </p>

        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <Link to="/termos" target="_blank" className="font-semibold text-(--acento) hover:underline">
            Ler Termos de Uso ↗
          </Link>
          <Link to="/privacidade" target="_blank" className="font-semibold text-(--acento) hover:underline">
            Ler Política de Privacidade ↗
          </Link>
        </div>

        {consentimentos.length > 0 && (
          <div className="mt-6 rounded-2xl border border-borda bg-zinc-900/50 p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Trilha de Auditoria de Consentimento
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-300">
              {consentimentos.map((c) => (
                <li
                  key={c.id_consentimento}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-borda/40 pb-2 last:border-0 last:pb-0"
                >
                  <span className="font-medium text-white">
                    {c.tipo_consentimento === 'termos_de_uso' ? 'Termos de Uso' : 'Política de Privacidade'}{' '}
                    <span className="text-suave">({c.versao_termo})</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      c.aceite
                        ? 'border border-lima/40 bg-lima/15 text-lima'
                        : 'border border-rosa/40 bg-rosa/15 text-rosa'
                    }`}
                  >
                    {c.aceite ? 'Aceito' : 'Revogado'} em{' '}
                    {new Date(c.data_registro).toLocaleString('pt-BR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {erroLgpd && <p className="mt-4 text-sm text-rosa">{erroLgpd}</p>}

        {confirmacaoLgpd ? (
          <div className="mt-6 rounded-2xl border border-rosa/40 bg-rosa/10 p-5 space-y-4">
            <p className="text-sm font-medium text-white">
              {confirmacaoLgpd === 'revogar'
                ? 'Ao revogar seu consentimento, registraremos a revogação para auditoria e sua conta será inativada imediatamente. Deseja prosseguir?'
                : 'ATENÇÃO: Esta ação excluirá permanentemente sua conta, perfil, matches, mensagens e registros associados. Esta operação não pode ser desfeita.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Botao
                type="button"
                variante="contorno"
                onClick={() => setConfirmacaoLgpd(null)}
                disabled={carregandoLgpd}
              >
                Cancelar
              </Botao>
              <Botao type="button" variante="rosa" onClick={confirmarAcaoLgpd} disabled={carregandoLgpd}>
                {carregandoLgpd
                  ? 'Processando…'
                  : confirmacaoLgpd === 'revogar'
                    ? 'Confirmar revogação'
                    : 'Confirmar exclusão definitiva'}
              </Botao>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3 border-t border-borda/60 pt-5">
            <Botao type="button" variante="contorno" onClick={baixarMeusDados} disabled={carregandoLgpd}>
              {carregandoLgpd ? 'Gerando arquivo…' : 'Exportar meus dados (JSON)'}
            </Botao>
            <Botao
              type="button"
              variante="contorno"
              onClick={() => {
                setErroLgpd('')
                setConfirmacaoLgpd('revogar')
              }}
              disabled={carregandoLgpd}
            >
              Revogar consentimento
            </Botao>
            <Botao
              type="button"
              variante="rosa"
              onClick={() => {
                setErroLgpd('')
                setConfirmacaoLgpd('excluir')
              }}
              disabled={carregandoLgpd}
            >
              Excluir conta definitivamente
            </Botao>
          </div>
        )}
      </Cartao>
    </>
  )
}