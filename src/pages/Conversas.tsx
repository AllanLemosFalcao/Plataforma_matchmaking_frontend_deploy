import { useEffect, useRef, useState, type FormEvent } from 'react'
import { io, type Socket } from 'socket.io-client'
import { Link, useParams } from 'react-router'
import { CabecalhoPagina } from '../components/CabecalhoPagina'
import { FotoPerfil } from '../components/FotoPerfil'
import { IconeEnviar, IconeVoltar } from '../components/icones'
import { Cartao } from '../components/ui'
import { useAuth } from '../contexts/auth'
import * as api from '../services/api'
import type { Match, Mensagem, Perfil } from '../types'
import { formatarHora } from '../utils/formatar'
import { subtitulo } from '../utils/perfil'

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function Conversas() {
  const { matchId } = useParams()
  const { usuario } = useAuth()
  const [conversas, setConversas] = useState<Array<{ match: Match; outro: Perfil }> | null>(null)
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [texto, setTexto] = useState('')
  const fim = useRef<HTMLDivElement>(null)

  // Recarrega ao trocar de conversa: um match novo (ex.: aceito pelo sino) ainda não está na lista
  useEffect(() => {
    if (usuario) api.listarMatches(usuario.id).then(setConversas)
  }, [usuario, matchId])

  // WebSocket autenticado em tempo real vinculado à sessão e ao match ativo
  useEffect(() => {
    if (!usuario || !matchId) return
    let atual = true

    const token = localStorage.getItem('token')
    if (!token) return

    // 1. Busca o histórico de mensagens salvas no banco
    api
      .listarMensagens(matchId)
      .then((m) => {
        if (atual) setMensagens(m)
      })
      .catch((err) => {
        if (atual) {
          console.error('Erro ao carregar mensagens:', err)
          setMensagens([])
        }
      })

    // 2. Abre conexão WebSocket enviando o token JWT da sessão atual
    const socket: Socket = io(SOCKET_URL, {
      auth: { token },
    })

    const entrarNaSala = () => {
      socket.emit('entrar_conversa', matchId)
    }

    if (socket.connected) {
      entrarNaSala()
    }
    socket.on('connect', entrarNaSala)

    // 3. Escuta novas mensagens disparadas pelo backend para este match
    const lidarComNovaMensagem = (novaMsg: Mensagem) => {
      if (novaMsg.matchId && novaMsg.matchId !== matchId) return
      setMensagens((msgsAntigas) => {
        if (msgsAntigas.some((m) => m.id === novaMsg.id)) return msgsAntigas
        return [...msgsAntigas, novaMsg]
      })
    }

    const lidarComErroConversa = (erro: { error?: string }) => {
      console.warn('Acesso negado na sala de conversa:', erro?.error)
    }

    socket.on('nova_mensagem', lidarComNovaMensagem)
    socket.on('erro_conversa', lidarComErroConversa)

    return () => {
      atual = false
      socket.emit('sair_conversa', matchId)
      socket.off('connect', entrarNaSala)
      socket.off('nova_mensagem', lidarComNovaMensagem)
      socket.off('erro_conversa', lidarComErroConversa)
      socket.disconnect()
    }
  }, [usuario, matchId])

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensagens])

  if (!usuario) return null
  const aberta = conversas?.find((c) => c.match.id === matchId)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!usuario || !matchId || !texto.trim()) return

    const textoEnviado = texto.trim()
    setTexto('')

    try {
      const msg = await api.enviarMensagem(matchId, usuario.id, textoEnviado)
      setMensagens((m) => {
        if (m.some((existente) => existente.id === msg.id)) return m
        return [...m, msg]
      })
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err)
      setTexto(textoEnviado)
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Conversas" subtitulo="Converse com as conexões que deram match com você." />

      <Cartao className="grid h-[calc(100dvh-16rem)] min-h-[28rem] overflow-hidden md:h-[calc(100dvh-20rem)] md:grid-cols-[minmax(0,22rem)_1fr]">
        {/* Lista de conversas — no celular só aparece quando nenhuma está aberta */}
        <aside className={`overflow-y-auto border-borda/70 md:block md:border-r ${matchId ? 'hidden' : ''}`}>
          {conversas?.length === 0 && (
            <p className="p-6 text-suave">
              Nenhuma conversa ainda. As conversas aparecem quando um interesse é correspondido.
            </p>
          )}
          <ul>
            {conversas?.map(({ match, outro }) => (
              <li key={match.id}>
                <Link
                  to={`/conversas/${match.id}`}
                  className={`flex items-center gap-3 px-5 py-4 transition hover:bg-white/5 ${
                    match.id === matchId ? 'bg-white/10' : ''
                  }`}
                >
                  <FotoPerfil perfil={outro} tamanho="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{outro.nome}</p>
                    <p className="truncate text-sm text-suave">{subtitulo(outro)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <section className={`min-h-0 flex-col ${matchId ? 'flex' : 'hidden md:flex'}`}>
          {aberta && (
            <header className="flex items-center gap-3 border-b border-borda/70 px-5 py-3">
              <Link to="/conversas" className="md:hidden shrink-0" aria-label="Voltar">
                <IconeVoltar />
              </Link>

              <Link
                to={`/perfil/${aberta.outro.id}`}
                className="flex items-center gap-3 min-w-0 transition hover:opacity-80"
                aria-label={`Ver perfil de ${aberta.outro.nome}`}
              >
                <FotoPerfil perfil={aberta.outro} tamanho="sm" />
                <p className="truncate font-medium">{aberta.outro.nome}</p>
              </Link>
            </header>
          )}

          <div className="flex-1 space-y-2 overflow-y-auto p-5">
            {!matchId && <p className="grid h-full place-items-center text-suave">Selecione uma conversa.</p>}
            {matchId && mensagens.length === 0 && (
              <p className="grid h-full place-items-center text-center text-suave">
                Vocês deram match! Mande a primeira mensagem.
              </p>
            )}
            {mensagens.map((m) => {
              const minha = m.autorId === usuario.id
              return (
                <div
                  key={m.id}
                  className={`w-fit max-w-[80%] rounded-2xl px-4 py-2 ${
                    minha ? 'ml-auto bg-(--acento) text-zinc-950' : 'bg-white/10'
                  }`}
                >
                  <p>{m.texto}</p>
                  <p className={`text-right text-[10px] ${minha ? 'text-zinc-800' : 'text-suave'}`}>
                    {formatarHora(m.enviadaEm)}
                  </p>
                </div>
              )
            })}
            <div ref={fim} />
          </div>

          <form onSubmit={enviar} className="flex items-center gap-3 border-t border-borda/70 px-5 py-6 sm:px-11">
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva uma mensagem"
              disabled={!aberta}
              className="flex-1 rounded-lg border border-borda bg-zinc-900 px-5 py-3 outline-none placeholder:text-zinc-500 focus:border-(--acento) disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!aberta || !texto.trim()}
              aria-label="Enviar"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-(--acento) text-zinc-950 disabled:opacity-40"
            >
              <IconeEnviar />
            </button>
          </form>
        </section>
      </Cartao>
    </>
  )
}