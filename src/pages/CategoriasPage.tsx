import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Categoria } from '@/types/database';
import { Plus, Pencil, Trash2, Check, X, Tag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageTransition from '@/components/PageTransition';

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [prodCount, setProdCount] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newNome, setNewNome] = useState('');
  const [creating, setCreating] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadData = async () => {
    const [catRes, prodRes] = await Promise.all([
      supabase.from('categorias').select('*').order('nome'),
      supabase.from('produtos').select('id, categoria_id'),
    ]);
    setCategorias(catRes.data || []);
    const counts: Record<string, number> = {};
    (prodRes.data || []).forEach(p => {
      if (p.categoria_id) counts[p.categoria_id] = (counts[p.categoria_id] || 0) + 1;
    });
    setProdCount(counts);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async () => {
    if (!newNome.trim()) { toast.error('Nome obrigatório'); return; }
    setCreating(true);
    const { error } = await supabase.from('categorias').insert({ nome: newNome.trim() });
    setCreating(false);
    if (error) { toast.error('Erro ao criar categoria'); return; }
    toast.success('Categoria criada');
    setShowForm(false);
    setNewNome('');
    loadData();
  };

  const handleEdit = async () => {
    if (!editNome.trim()) { toast.error('Nome obrigatório'); return; }
    setSaving(true);
    const { error } = await supabase.from('categorias').update({ nome: editNome.trim() }).eq('id', editId);
    setSaving(false);
    if (error) { toast.error('Erro ao actualizar'); return; }
    toast.success('Categoria actualizada');
    setEditId(null);
    loadData();
  };

  const handleDelete = async (cat: Categoria) => {
    const count = prodCount[cat.id] || 0;
    if (count > 0) {
      toast.error(`Não podes apagar: esta categoria tem ${count} produto(s)`);
      return;
    }
    if (!confirm(`Apagar "${cat.nome}"?`)) return;
    setDeleting(cat.id);
    const { error } = await supabase.from('categorias').delete().eq('id', cat.id);
    setDeleting(null);
    if (error) { toast.error('Erro ao apagar'); return; }
    toast.success('Categoria apagada');
    loadData();
  };

  return (
    <PageTransition>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Categorias</h1>
          <p className="text-sm text-muted-foreground">{categorias.length} categoria(s)</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Nova Categoria
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="mb-6 rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Nova Categoria</h2>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Nome *</label>
            <input
              value={newNome}
              onChange={e => setNewNome(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button onClick={() => { setShowForm(false); setNewNome(''); }} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
              Cancelar
            </button>
            <button onClick={handleCreate} disabled={creating} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {creating && <Loader2 className="h-4 w-4 animate-spin" />} Criar
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-2">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="flex animate-pulse items-center gap-4 rounded-xl border border-border bg-card p-4">
              <div className="h-10 w-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-3 w-20 rounded bg-muted" />
              </div>
            </div>
          ))
        ) : categorias.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">Nenhuma categoria</div>
        ) : (
          categorias.map(cat => (
            <div key={cat.id} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-secondary/30">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-lg">
                {cat.icone || <Tag className="h-5 w-5 text-primary" />}
              </div>
              {editId === cat.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <input value={editNome} onChange={e => setEditNome(e.target.value)} className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary" />
                  <button onClick={handleEdit} disabled={saving} className="rounded-lg p-1.5 text-success hover:bg-success/10">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </button>
                  <button onClick={() => setEditId(null)} className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{cat.nome}</p>
                    <p className="text-xs text-muted-foreground">{prodCount[cat.id] || 0} produto(s)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditId(cat.id); setEditNome(cat.nome); }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(cat)} disabled={deleting === cat.id} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50">
                      {deleting === cat.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </PageTransition>
  );
}
