import { useEffect, useState, type ReactNode } from 'react'
import * as api from '../services/api'
import type { DadosCadastro, Perfil, Plano } from '../types'
import { AuthContext } from './auth'

const CHAVE = 'usuario'

function tokenExpirado(token: string | null): boolean {
  if (!token) return true
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return true
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64)) as { exp?: number }
    if (!payload.exp) return false
    return payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

function carregarUsuario(): Perfil | null {
  try {
    const salvo = localStorage.getItem(CHAVE)
    const token = localStorage.getItem('token')

    if (!salvo || tokenExpirado(token)) {
      localStorage.removeItem(CHAVE)
      localStorage.removeItem('token')
      return null
    }

    return JSON.parse(salvo) as Perfil
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Perfil | null>(carregarUsuario)

  function salvar(perfil: Perfil | null) {
    setUsuario(perfil)
    if (perfil) {
      localStorage.setItem(CHAVE, JSON.stringify(perfil))
    } else {
      localStorage.removeItem(CHAVE)
      localStorage.removeItem('token')
    }
  }

  useEffect(() => {
    const lidarComSessaoExpirada = () => {
      setUsuario(null)
    }

    window.addEventListener('auth:sessao-expirada', lidarComSessaoExpirada)
    return () => window.removeEventListener('auth:sessao-expirada', lidarComSessaoExpirada)
  }, [])

  const value = {
    usuario,
    entrar: async (email: string, senha: string) => salvar(await api.login(email, senha)),
    cadastrar: async (dados: DadosCadastro) => salvar(await api.cadastrar(dados)),
    atualizar: async (perfil: Perfil) => salvar(await api.atualizarPerfil(perfil)),
    alterarPlano: async (novoPlano: Plano) => {
      const confirmado = await api.alterarPlano(novoPlano)
      if (usuario) salvar({ ...usuario, plano: confirmado })
    },
    sair: () => salvar(null),
  }

  return <AuthContext value={value}>{children}</AuthContext>
}