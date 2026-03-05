import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Produto, Categoria } from '@/types/database';
import { Plus, Search, X, Pencil, Trash2, Star, Package, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageTransition from '@/components/PageTransition';

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadData = async () => {
    const [prodRes, catRes] = await Promise.all([
      supabase.from('produtos').select('*, categorias(nome)').order('created_at', { ascending: false }),
      supabase.from('categorias').select('*'),
    ]);
    setProdutos(prodRes.data || []);
    setCategorias(catRes.data || []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const toggleAtivo = async (p: Produto) => {
    const { error } = await supabase.from('produtos').update({ ativo: !p.ativo }).eq('id', p.id);
    if (error) { toast.error('Erro ao actualizar estado'); return; }
    toast.success(p.ativo ? 'Produto desactivado' : 'Produto activado');
    loadData();
  };

  const toggleDestaque = async (p: Produto) => {
    const { error } = await supabase.from('produtos').update({ destaque: !p.destaque }).eq('id', p.id);
    if (error) { toast.error('Erro ao actualizar destaque'); return; }
    toast.success(p.destaque ? 'Destaque removido' : 'Produto em destaque');
    loadData();
  };

  const deleteProduto = async (p: Produto) => {
    if (!confirm(`Apagar "${p.nome}"?`)) return;
    setDeleting(p.id);
    const { error } = await supabase.from('produtos').delete().eq('id', p.id);
    setDeleting(null);
    if (error) { toast.error('Erro ao apagar produto'); return; }
    toast.success('Produto apagado');
    loadData();
  };

  const filtered = produtos.filter(p => {
    if (search && !p.nome.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter && p.categoria_id !== catFilter) return false;
    if (statusFilter === 'ativo' && !p.ativo) return false;
    if (statusFilter === 'inativo' && p.ativo) return false;
    return true;
  });

  const hasFilters = search || catFilter || statusFilter;

  return (
    <PageTransition>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Produtos</h1>
          <p className="text-sm text-muted-foreground">{produtos.length} produto(s) no total</p>
        </div>
        <Link
          to="/produtos/novo"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Novo Produto
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Pesquisar por nome..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>
        <select
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="">Todas categorias</option>
          {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="">Todos estados</option>
          <option value="ativo">Activos</option>
          <option value="inativo">Inactivos</option>
        </select>
        {hasFilters && (
          <button onClick={() => { setSearch(''); setCatFilter(''); setStatusFilter(''); }} className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" /> Limpar
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 font-medium text-muted-foreground">Produto</th>
              <th className="hidden px-4 py-3 font-medium text-muted-foreground sm:table-cell">Preço</th>
              <th className="hidden px-4 py-3 font-medium text-muted-foreground md:table-cell">Categoria</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Estado</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Destaque</th>
              <th className="px-4 py-3 font-medium text-muted-foreground">Acções</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-border">
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-5 w-20 animate-pulse rounded bg-muted" /></td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nenhum produto encontrado</td></tr>
            ) : (
              filtered.map(p => (
                <tr key={p.id} className="border-b border-border transition-colors hover:bg-secondary/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.imagem_principal ? (
                        <img src={p.imagem_principal} alt={p.nome} className="h-9 w-9 rounded-lg object-cover" />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted"><Package className="h-4 w-4 text-muted-foreground" /></div>
                      )}
                      <span className="font-medium text-foreground">{p.nome}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">{Number(p.preco).toLocaleString('pt-MZ')} MT</td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{p.categorias?.nome || '—'}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleAtivo(p)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        p.ativo ? 'bg-success/10 text-success hover:bg-success/20' : 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                      }`}
                    >
                      {p.ativo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleDestaque(p)}>
                      <Star className={`h-5 w-5 transition-colors ${p.destaque ? 'fill-warning text-warning' : 'text-muted-foreground hover:text-warning'}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/produtos/${p.id}/editar`} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => deleteProduto(p)}
                        disabled={deleting === p.id}
                        className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                      >
                        {deleting === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </PageTransition>
  );
}
