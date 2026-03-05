import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Categoria } from '@/types/database';
import { ArrowLeft, Loader2, Eye, Star } from 'lucide-react';
import { toast } from 'sonner';
import PageTransition from '@/components/PageTransition';

export default function ProdutoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [imagem, setImagem] = useState('');
  const [imagem2, setImagem2] = useState('');
  const [imagem3, setImagem3] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [destaque, setDestaque] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: cats } = await supabase.from('categorias').select('*').order('nome');
      setCategorias(cats || []);

      if (id) {
        const { data } = await supabase.from('produtos').select('*').eq('id', id).single();
        if (data) {
          setNome(data.nome);
          setDescricao(data.descricao || '');
          setPreco(String(data.preco));
          setCategoriaId(data.categoria_id || '');
          setImagem(data.imagem_principal || '');
          setImagem2(data.imagem_2 || '');
          setImagem3(data.imagem_3 || '');
          setAtivo(data.ativo);
          setDestaque(data.destaque);
        }
      }
      setLoadingData(false);
    }
    load();
  }, [id]);

  const handleSave = async () => {
    if (!nome.trim() || !preco || !categoriaId) {
      toast.error('Preencha os campos obrigatórios: Nome, Preço e Categoria');
      return;
    }

    setSaving(true);
    const payload = {
      nome: nome.trim(),
      descricao: descricao.trim() || null,
      preco: parseFloat(preco),
      categoria_id: categoriaId,
      imagem_principal: imagem.trim() || null,
      imagem_2: imagem2.trim() || null,
      imagem_3: imagem3.trim() || null,
      ativo,
      destaque,
    };

    let error;
    if (isEdit) {
      ({ error } = await supabase.from('produtos').update(payload).eq('id', id));
    } else {
      ({ error } = await supabase.from('produtos').insert(payload));
    }

    setSaving(false);
    if (error) {
      toast.error('Erro ao guardar produto');
      return;
    }
    toast.success(isEdit ? 'Produto actualizado' : 'Produto criado');
    navigate('/produtos');
  };

  if (loadingData) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageTransition>
      <button onClick={() => navigate('/produtos')} className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </button>
      <h1 className="mb-6 text-2xl font-bold text-foreground">{isEdit ? 'Editar Produto' : 'Novo Produto'}</h1>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Informação Básica</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-foreground">Nome *</label>
              <input value={nome} onChange={e => setNome(e.target.value)} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-foreground">Descrição</label>
              <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={3} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Preço (MT) *</label>
              <input type="number" min="0" step="0.01" value={preco} onChange={e => setPreco(e.target.value)} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Categoria *</label>
              <select value={categoriaId} onChange={e => setCategoriaId(e.target.value)} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary">
                <option value="">Seleccionar...</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Imagens (URLs)</h2>
          <div className="space-y-4">
            {[
              { label: 'Imagem Principal', value: imagem, set: setImagem },
              { label: 'Imagem 2 (opcional)', value: imagem2, set: setImagem2 },
              { label: 'Imagem 3 (opcional)', value: imagem3, set: setImagem3 },
            ].map(({ label, value, set }) => (
              <div key={label}>
                <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
                <input value={value} onChange={e => set(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary" />
                {value && (
                  <img src={value} alt={label} className="mt-2 h-24 w-24 rounded-lg border border-border object-cover" onError={e => (e.currentTarget.style.display = 'none')} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Opções</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Eye className="h-5 w-5 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">Activo</p>
                  <p className="text-xs text-muted-foreground">O produto será visível na loja</p>
                </div>
              </div>
              <button
                onClick={() => setAtivo(!ativo)}
                className={`relative h-6 w-11 rounded-full transition-colors ${ativo ? 'bg-success' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-primary-foreground transition-transform ${ativo ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Star className="h-5 w-5 text-warning" />
                <div>
                  <p className="text-sm font-medium text-foreground">Em Destaque</p>
                  <p className="text-xs text-muted-foreground">Aparece na secção de destaques</p>
                </div>
              </div>
              <button
                onClick={() => setDestaque(!destaque)}
                className={`relative h-6 w-11 rounded-full transition-colors ${destaque ? 'bg-warning' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-primary-foreground transition-transform ${destaque ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button onClick={() => navigate('/produtos')} className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? 'Guardar Alterações' : 'Criar Produto'}
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
