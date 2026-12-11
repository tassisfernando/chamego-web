import { Plus, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { insumosApi, produtosApi } from '@/api/services'
import { Button, Field, Input, Select } from '@/components/ui'
import type { ItemKit } from '@/types/api'

export type LinhaKitForm = {
  tipo: 'PRODUTO' | 'INSUMO'
  itemId: string
  quantidade: string
  obrigatorio: boolean
}

export function kitItensParaLinhas(itens: ItemKit[] | undefined): LinhaKitForm[] {
  return (itens ?? []).map((item) => ({
    tipo: item.itemProdutoId ? 'PRODUTO' : 'INSUMO',
    itemId: item.itemProdutoId ?? item.itemInsumoId ?? '',
    quantidade: String(item.quantidade),
    obrigatorio: item.obrigatorio,
  }))
}

export function linhasKitParaPayload(linhas: LinhaKitForm[]): ItemKit[] {
  return linhas
    .filter((l) => l.itemId && Number(l.quantidade) > 0)
    .map((l) => ({
      itemProdutoId: l.tipo === 'PRODUTO' ? l.itemId : null,
      itemInsumoId: l.tipo === 'INSUMO' ? l.itemId : null,
      quantidade: Number(l.quantidade),
      obrigatorio: l.obrigatorio,
    }))
}

export function KitItensFields({
  linhas,
  onChange,
}: {
  linhas: LinhaKitForm[]
  onChange: (linhas: LinhaKitForm[]) => void
}) {
  const produtos = useQuery({ queryKey: ['produtos-opcoes'], queryFn: () => produtosApi.opcoes() })
  const insumos = useQuery({ queryKey: ['insumos-opcoes'], queryFn: () => insumosApi.opcoes() })

  const produtosNaoKit = useMemo(
    () => (produtos.data ?? []).filter((p) => p.categoria !== 'KIT'),
    [produtos.data],
  )

  function atualizar(index: number, patch: Partial<LinhaKitForm>) {
    onChange(linhas.map((linha, i) => (i === index ? { ...linha, ...patch } : linha)))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-ink">Composição do kit</h3>
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            onChange([
              ...linhas,
              { tipo: 'PRODUTO', itemId: '', quantidade: '1', obrigatorio: true },
            ])
          }
        >
          <Plus className="size-4" />
          Adicionar item
        </Button>
      </div>
      {linhas.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Adicione velas, insumos ou complementos. Itens obrigatórios limitam o estoque disponível do
          kit.
        </p>
      ) : null}
      {linhas.map((linha, index) => (
        <div
          key={index}
          className="grid gap-2 rounded-xl border border-line bg-white/70 p-3 md:grid-cols-[0.8fr_1.4fr_0.6fr_0.8fr_auto]"
        >
          <Field label="Tipo">
            <Select
              value={linha.tipo}
              onChange={(e) =>
                atualizar(index, {
                  tipo: e.target.value as 'PRODUTO' | 'INSUMO',
                  itemId: '',
                })
              }
            >
              <option value="PRODUTO">Produto</option>
              <option value="INSUMO">Insumo</option>
            </Select>
          </Field>
          <Field label={linha.tipo === 'PRODUTO' ? 'Produto' : 'Insumo'}>
            <Select
              value={linha.itemId}
              onChange={(e) => atualizar(index, { itemId: e.target.value })}
              required
            >
              <option value="">Selecione…</option>
              {linha.tipo === 'PRODUTO'
                ? produtosNaoKit.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} (est. {p.estoqueAtual})
                    </option>
                  ))
                : (insumos.data ?? []).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nome} (est. {i.estoqueAtual})
                    </option>
                  ))}
            </Select>
          </Field>
          <Field label="Qtde / kit">
            <Input
              type="number"
              min={0.001}
              step="0.001"
              required
              value={linha.quantidade}
              onChange={(e) => atualizar(index, { quantidade: e.target.value })}
            />
          </Field>
          <Field label="Obrigatoriedade">
            <Select
              value={linha.obrigatorio ? 'OBRIGATORIO' : 'OPCIONAL'}
              onChange={(e) => atualizar(index, { obrigatorio: e.target.value === 'OBRIGATORIO' })}
            >
              <option value="OBRIGATORIO">Obrigatório</option>
              <option value="OPCIONAL">Opcional</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange(linhas.filter((_, i) => i !== index))}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}