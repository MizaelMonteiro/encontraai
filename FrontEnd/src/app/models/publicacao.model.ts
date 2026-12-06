export interface Publicacao {
  id: number;
  usuario_id?: number;
  categoria_id?: number;
  tipo: 'perdido' | 'encontrado';
  titulo: string;
  descricao: string;
  data_ocorrencia: string;
  local: string;
  status: 'ativo' | 'em_negociacao' | 'recuperado';
  criado_em: string;
  nome_usuario: string;
  nome_categoria: string;
}