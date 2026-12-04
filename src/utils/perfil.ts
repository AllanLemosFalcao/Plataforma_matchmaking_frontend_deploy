import type { Perfil } from '../types'
import { formatarReais } from '../utils/formatar'

const ROTULOS_TIPO_INVESTIDOR: Record<string, string> = {
  anjo: 'Investidor Anjo',
  vc: 'Fundo VC',
  corporate: 'Corporate Venture (CVC)',
  outro: 'Outro',
}

const ROTULOS_ALCANCE_GEOGRAFICO: Record<string, string> = {
  nacional: 'Nacional (Todo o Brasil)',
  regional: 'Regional (Mesmo estado)',
  local: 'Local (Mesma cidade)',
}

export function subtitulo(perfil: Perfil) {
  return perfil.papel === 'startup'
    ? `${perfil.segmento} - ${perfil.estagio}`
    : perfil.segmentosInteresse.slice(0, 3).join(', ')
}

export function destaque(perfil: Perfil) {
  return perfil.papel === 'startup'
    ? `${perfil.participacaoOferecida}% de Equity`
    : `${formatarReais(perfil.investimentoMinimo)} – ${formatarReais(perfil.investimentoMaximo)}`
}

export function compatibilidadeVisual(score?: number) {
  if (score === undefined || score === null) return null

  const percentual = Math.min(Math.max(score, 0), 100)

  if (percentual >= 80) return `🔥 ${percentual}% aderência`
  if (percentual >= 50) return `👍 ${percentual}% aderência`
  return `${percentual}% aderência`
}

export function localizacaoCompleta(perfil: Pick<Perfil, 'localizacao' | 'uf'>) {
  if (!perfil.localizacao) return perfil.uf || ''
  return perfil.uf ? `${perfil.localizacao} - ${perfil.uf}` : perfil.localizacao
}

export function rotuloTipoInvestidor(tipo?: string) {
  if (!tipo) return null
  return ROTULOS_TIPO_INVESTIDOR[tipo.toLowerCase()] || tipo
}

export function rotuloAlcanceGeografico(alcance?: string) {
  if (!alcance) return null
  return ROTULOS_ALCANCE_GEOGRAFICO[alcance.toLowerCase()] || alcance
}

export function faixaEquity(min?: number, max?: number) {
  const temMin = min !== undefined && min !== null
  const temMax = max !== undefined && max !== null

  if (temMin && temMax) return `${min}% – ${max}%`
  if (temMin) return `A partir de ${min}%`
  if (temMax) return `Até ${max}%`
  return null
}

export function separarTags(valor?: string): string[] {
  if (!valor) return []
  return valor
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}