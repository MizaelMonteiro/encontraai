import conexao from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// Listar todas as denúncias
export async function listarTodasDenuncias() {

    const [denuncias] = await conexao.execute<RowDataPacket[]>(
        `SELECT
            d.id,
            d.usuario_id,
            u.nome AS nome_denunciante,
            d.publicacao_id,
            p.titulo AS titulo_publicacao,
            p.usuario_id AS autor_id,
            autor.nome AS nome_autor,
            d.motivo,
            d.descricao,
            d.status,
            d.criada_em
        FROM denuncias d
        INNER JOIN usuarios u ON d.usuario_id = u.id
        INNER JOIN publicacoes p ON d.publicacao_id = p.id
        INNER JOIN usuarios autor ON p.usuario_id = autor.id
        ORDER BY d.criada_em DESC`
    );

    return denuncias;
}


// Atualizar status de uma denúncia
export async function atualizarStatusDenuncia(
    id: number,
    status: 'pendente' | 'analisada' | 'resolvida'
) {

    const [resultado] = await conexao.execute<ResultSetHeader>(
        `UPDATE denuncias
         SET status = ?
         WHERE id = ?`,
        [status, id]
    );

    return resultado.affectedRows;
}


// Remover publicação
export async function removerPublicacao(id: number) {

    const [resultado] = await conexao.execute<ResultSetHeader>(
        `UPDATE publicacoes
         SET status = 'removido'
         WHERE id = ?
         AND status <> 'removido'`,
        [id]
    );

    return resultado.affectedRows;
}