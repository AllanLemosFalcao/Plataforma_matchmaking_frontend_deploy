import type { InputHTMLAttributes } from 'react'
import { ESTAGIOS, SEGMENTOS } from '../constants'
import type { Estagio, PerfilInvestidor, PerfilStartup, Segmento } from '../types'
import { formatarReais } from '../utils/formatar'
import { AreaTexto, Campo, Chips, Selecao } from './ui'

type DadosStartup = Omit<PerfilStartup, 'id' | 'email' | 'papel'>
type DadosInvestidor = Omit<PerfilInvestidor, 'id' | 'email' | 'papel'>

const OPCOES_MODELOS_NEGOCIO = [
  'B2B',
  'B2C',
  'B2B2C',
  'SaaS',
  'Marketplace',
  'Assinatura',
] as const

const OPCOES_SMART_MONEY = [
  'Capital',
  'Mentoria',
  'Networking',
  'Apoio Operacional',
  'Acesso a Clientes',
] as const

const OPCOES_TIPO_INVESTIDOR = [
  'Investidor Anjo',
  'Fundo VC',
  'Corporate Venture (CVC)',
  'Outro',
] as const

const MAPA_TIPO_PARA_BANCO: Record<string, string> = {
  'Investidor Anjo': 'anjo',
  'Fundo VC': 'vc',
  'Corporate Venture (CVC)': 'corporate',
  'Outro': 'outro',
}

const MAPA_BANCO_PARA_TIPO: Record<string, string> = {
  anjo: 'Investidor Anjo',
  vc: 'Fundo VC',
  corporate: 'Corporate Venture (CVC)',
  outro: 'Outro',
}

const OPCOES_ALCANCE = [
  'Nacional (Todo o Brasil)',
  'Regional (Mesmo estado)',
  'Local (Mesma cidade)',
] as const

const MAPA_ALCANCE_PARA_BANCO: Record<string, string> = {
  'Nacional (Todo o Brasil)': 'nacional',
  'Regional (Mesmo estado)': 'regional',
  'Local (Mesma cidade)': 'local',
}

const MAPA_BANCO_PARA_ALCANCE: Record<string, string> = {
  nacional: 'Nacional (Todo o Brasil)',
  regional: 'Regional (Mesmo estado)',
  local: 'Local (Mesma cidade)',
}

function textoParaLista(valor?: string): string[] {
  if (!valor) return []
  return valor
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function listaParaTexto(lista: string[]): string {
  return lista.map((item) => item.trim()).filter(Boolean).join(',')
}

/** Campo de valor em reais: mostra "R$ 250.000" e guarda o número. */
function CampoMoeda({
  label,
  valor,
  onValor,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  label: string
  valor: number
  onValor: (v: number) => void
}) {
  return (
    <Campo
      label={label}
      inputMode="numeric"
      value={valor ? formatarReais(valor) : ''}
      onChange={(e) => onValor(Number(e.target.value.replace(/\D/g, '')))}
      {...props}
    />
  )
}

export function CamposStartup({
  dados,
  mudar,
}: {
  dados: DadosStartup
  mudar: (campos: Partial<DadosStartup>) => void
}) {
  return (
    <>
      <AreaTexto
        label="Descrição curta"
        placeholder="O que sua startup resolve e para quem?"
        required
        value={dados.descricao}
        onChange={(e) => mudar({ descricao: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-4">
        <Selecao
          label="Segmento"
          opcoes={SEGMENTOS}
          value={dados.segmento}
          onChange={(e) => mudar({ segmento: e.target.value as Segmento })}
        />
        <Selecao
          label="Estágio"
          opcoes={ESTAGIOS}
          value={dados.estagio}
          onChange={(e) => mudar({ estagio: e.target.value as Estagio })}
        />
      </div>
      <div className="grid grid-cols-[1fr_96px] gap-4">
        <Campo
          label="Localização (Cidade)"
          placeholder="Ex.: Recife"
          required
          value={dados.localizacao}
          onChange={(e) => mudar({ localizacao: e.target.value })}
        />
        <Campo
          label="UF"
          placeholder="Ex.: PE"
          maxLength={2}
          value={dados.uf || ''}
          onChange={(e) => mudar({ uf: e.target.value.toUpperCase() })}
        />
      </div>
      <AreaTexto
        label="Composição da equipe"
        placeholder="Ex.: 3 fundadores + 2 colaboradores"
        rows={2}
        value={dados.composicaoEquipe}
        onChange={(e) => mudar({ composicaoEquipe: e.target.value })}
      />
      <Campo
        label="Mercado de atuação"
        placeholder="Quem é o seu cliente?"
        value={dados.mercado}
        onChange={(e) => mudar({ mercado: e.target.value })}
      />
      <Campo
        label="Modelo de negócio"
        placeholder="Ex.: B2B, SaaS, Marketplace"
        value={dados.modeloNegocio}
        onChange={(e) => mudar({ modeloNegocio: e.target.value })}
      />
      <Chips
        label="Apoio buscado além do capital (Smart Money)"
        opcoes={OPCOES_SMART_MONEY}
        selecionados={textoParaLista(dados.apoioBuscado)}
        onChange={(v) => mudar({ apoioBuscado: listaParaTexto(v) })}
      />
      <div className="grid grid-cols-[1fr_auto] gap-4">
        <CampoMoeda
          label="Valor de investimento pretendido (R$)"
          placeholder="Ex.: R$ 300.000"
          required
          valor={dados.valorInvestimento}
          onValor={(v) => mudar({ valorInvestimento: v })}
        />
        <Campo
          label="Participação (%)"
          type="number"
          min={0}
          max={100}
          step={0.5}
          placeholder="Ex.: 10"
          required
          className="w-32"
          value={dados.participacaoOferecida || ''}
          onChange={(e) => mudar({ participacaoOferecida: Number(e.target.value) })}
        />
      </div>

      {/* ================= MATERIAIS DE APRESENTAÇÃO ================= */}
      <div className="pt-4 mt-2 space-y-4 border-t border-white/10">
        <h3 className="text-[15px] font-semibold text-zinc-300">Materiais de Apresentação (Opcional)</h3>
        
        <Campo
          label="Link do Vídeo de Pitch (YouTube)"
          placeholder="Ex.: https://www.youtube.com/watch?v=..."
          value={dados.video_pitch_url || ''}
          onChange={(e) => mudar({ video_pitch_url: e.target.value })}
        />
        
        <Campo
          label="Link do Business Model Canvas ou Pitch Deck (PDF/Drive)"
          placeholder="Ex.: https://drive.google.com/file/d/..."
          value={dados.documento_canvas_url || ''}
          onChange={(e) => mudar({ documento_canvas_url: e.target.value })}
        />
      </div>
    </>
  )
}

export function CamposInvestidor({
  dados,
  mudar,
}: {
  dados: DadosInvestidor
  mudar: (campos: Partial<DadosInvestidor>) => void
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Selecao
          label="Perfil do investidor"
          opcoes={OPCOES_TIPO_INVESTIDOR}
          value={MAPA_BANCO_PARA_TIPO[dados.tipoInvestidor || 'anjo'] || 'Investidor Anjo'}
          onChange={(e) =>
            mudar({ tipoInvestidor: MAPA_TIPO_PARA_BANCO[e.target.value] || 'anjo' })
          }
        />
        <Selecao
          label="Alcance geográfico"
          opcoes={OPCOES_ALCANCE}
          value={
            MAPA_BANCO_PARA_ALCANCE[dados.alcanceGeografico || 'nacional'] ||
            'Nacional (Todo o Brasil)'
          }
          onChange={(e) =>
            mudar({ alcanceGeografico: MAPA_ALCANCE_PARA_BANCO[e.target.value] || 'nacional' })
          }
        />
      </div>
      <AreaTexto
        label="Tese de investimento"
        placeholder="O que você busca em uma startup?"
        required
        value={dados.tese || ''}
        onChange={(e) => mudar({ tese: e.target.value })}
      />
      <Chips
        label="Segmentos de interesse"
        opcoes={SEGMENTOS}
        selecionados={dados.segmentosInteresse || []}
        onChange={(v) => mudar({ segmentosInteresse: v })}
      />
      <Chips
        label="Estágios preferidos"
        opcoes={ESTAGIOS}
        selecionados={dados.estagiosPreferidos || []}
        onChange={(v) => mudar({ estagiosPreferidos: v })}
      />
      <Chips
        label="Modelos de negócio de interesse"
        opcoes={OPCOES_MODELOS_NEGOCIO}
        selecionados={textoParaLista(dados.modelosInteresse)}
        onChange={(v) => mudar({ modelosInteresse: listaParaTexto(v) })}
      />
      <Chips
        label="Como você atua com a startup (Smart Money)"
        opcoes={OPCOES_SMART_MONEY}
        selecionados={textoParaLista(dados.tipoAtuacao)}
        onChange={(v) => mudar({ tipoAtuacao: listaParaTexto(v) })}
      />
      <div className="grid grid-cols-2 gap-4">
        <CampoMoeda
          label="Investimento mínimo (R$)"
          placeholder="Ex.: R$ 50.000"
          valor={dados.investimentoMinimo || 0}
          onValor={(v) => mudar({ investimentoMinimo: v })}
        />
        <CampoMoeda
          label="Investimento máximo (R$)"
          placeholder="Ex.: R$ 500.000"
          valor={dados.investimentoMaximo || 0}
          onValor={(v) => mudar({ investimentoMaximo: v })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Campo
          label="Equity mínimo aceito (%)"
          type="number"
          min={0}
          max={100}
          step={0.5}
          placeholder="Ex.: 5"
          value={dados.equityMinimo ?? ''}
          onChange={(e) =>
            mudar({
              equityMinimo: e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
        />
        <Campo
          label="Equity máximo aceito (%)"
          type="number"
          min={0}
          max={100}
          step={0.5}
          placeholder="Ex.: 20"
          value={dados.equityMaximo ?? ''}
          onChange={(e) =>
            mudar({
              equityMaximo: e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
        />
      </div>
      <div className="grid grid-cols-[1fr_96px] gap-4">
        <Campo
          label="Localização (Cidade)"
          placeholder="Ex.: Recife"
          required
          value={dados.localizacao || ''}
          onChange={(e) => mudar({ localizacao: e.target.value })}
        />
        <Campo
          label="UF"
          placeholder="Ex.: PE"
          maxLength={2}
          value={dados.uf || ''}
          onChange={(e) => mudar({ uf: e.target.value.toUpperCase() })}
        />
      </div>
    </>
  )
}