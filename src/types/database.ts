export interface Categoria {
  id: string;
  nome: string;
  icone?: string;
  ordem?: number;
  created_at: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao: string | null;
  preco: number;
  imagem_principal: string | null;
  imagem_2: string | null;
  imagem_3: string | null;
  imagem_4: string | null;
  categoria_id: string | null;
  destaque: boolean;
  ativo: boolean;
  ordem?: number;
  created_at: string;
  updated_at: string;
  categorias?: { nome: string };
}
