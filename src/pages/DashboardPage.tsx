import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Produto, Categoria } from '@/types/database';
import { Package, Eye, Star, Tag, Plus } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

function StatCard({ label, value, icon: Icon, color, loading }: { label: string; value: number; icon: any; color: string; loading: boolean }) {
  const colorMap: Record<string, string> = {
    rosa: 'text-primary bg-primary/10',
    verde: 'text-success bg-success/10',
    amarelo: 'text-warning bg-warning/10',
    azul: 'text-info bg-info/10',
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-10 w-10 rounded-lg bg-muted" />
          <div className="h-4 w-20 rounded bg-muted" />
          <div className="h-7 w-12 rounded bg-muted" />
        </div>
      ) : (
        <>
          <div className={`inline-flex rounded-lg p-2.5 ${colorMap[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [prodRes, catRes] = await Promise.all([
        supabase.from('produtos').select('*, categorias(nome)').order('created_at', { ascending: false }),
        supabase.from('categorias').select('*'),
      ]);
      setProdutos(prodRes.data || []);
      setCategorias(catRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const totalProdutos = produtos.length;
  const produtosActivos = produtos.filter(p => p.ativo).length;
  const emDestaque = produtos.filter(p => p.destaque).length;
  const totalCategorias = categorias.length;
  const recentes = produtos.slice(0, 5);

  const categoriaStats = categorias.map(cat => ({
    nome: cat.nome,
    count: produtos.filter(p => p.categoria_id === cat.id).length,
  }));

  return (
    <PageTransition>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <Link
          to="/produtos/novo"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Novo Produto
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total de Produtos" value={totalProdutos} icon={Package} color="rosa" loading={loading} />
        <StatCard label="Produtos Activos" value={produtosActivos} icon={Eye} color="verde" loading={loading} />
        <StatCard label="Em Destaque" value={emDestaque} icon={Star} color="amarelo" loading={loading} />
        <StatCard label="Total de Categorias" value={totalCategorias} icon={Tag} color="azul" loading={loading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Products */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Produtos Recentes</h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex animate-pulse items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted" />
                  <div className="flex-1 space-y-1">
                    <div className="h-4 w-32 rounded bg-muted" />
                    <div className="h-3 w-20 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum produto encontrado</p>
          ) : (
            <div className="space-y-3">
              {recentes.map(p => (
                <div key={p.id} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-secondary">
                  {p.imagem_principal ? (
                    <img src={p.imagem_principal} alt={p.nome} className="h-10 w-10 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{p.nome}</p>
                    <p className="text-xs text-muted-foreground">{p.categorias?.nome || 'Sem categoria'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{Number(p.preco).toLocaleString('pt-MZ')} MT</p>
                    <div className="flex items-center gap-1.5">
                      {p.destaque && <Star className="h-3 w-3 fill-warning text-warning" />}
                      <span className={`text-xs ${p.ativo ? 'text-success' : 'text-destructive'}`}>
                        {p.ativo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Products by Category */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Produtos por Categoria</h2>
          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse space-y-1.5">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-2.5 rounded-full bg-muted" />
                </div>
              ))}
            </div>
          ) : categoriaStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma categoria encontrada</p>
          ) : (
            <div className="space-y-4">
              {categoriaStats.map(cs => {
                const pct = totalProdutos > 0 ? (cs.count / totalProdutos) * 100 : 0;
                return (
                  <div key={cs.nome}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="text-foreground">{cs.nome}</span>
                      <span className="text-muted-foreground">{cs.count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
