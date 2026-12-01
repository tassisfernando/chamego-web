import { todayIsoSaoPaulo } from '@/lib/utils'
import type { Pedido, StatusEntrega, StatusPedido } from '@/types/api'

type EntregaResumo = {
  dataEntrega?: string | null
  status: StatusPedido
  statusEntrega?: StatusEntrega
}

export function seloEntrega(pedido: EntregaResumo): {
  selo: string
  tone: 'ok' | 'warn' | 'neutral' | 'danger' | 'leaf'
  atrasada: boolean
} | null {
  if (!pedido.dataEntrega || pedido.status === 'CANCELADO') return null
  if (pedido.statusEntrega === 'ENTREGUE') {
    return { selo: 'Entregue', tone: 'ok', atrasada: false }
  }
  const hoje = todayIsoSaoPaulo()
  if (pedido.dataEntrega < hoje) {
    return { selo: 'Em atraso', tone: 'danger', atrasada: true }
  }
  if (pedido.dataEntrega === hoje) {
    return { selo: 'Entrega hoje', tone: 'ok', atrasada: false }
  }
  return { selo: 'Agendada', tone: 'leaf', atrasada: false }
}

export function podeMarcarEntregue(pedido: Pedido): boolean {
  return !!pedido.dataEntrega && pedido.status !== 'CANCELADO' && pedido.statusEntrega !== 'ENTREGUE'
}