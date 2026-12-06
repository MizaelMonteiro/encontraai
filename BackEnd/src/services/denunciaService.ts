import conexao from '../config/database';
import { RowDataPacket } from 'mysql2';

// Registrar uma denúncia
export async function registrarDenuncia(
    usuario_id: number,
    publicacao_id: number,
    motivo: string,
    descricao?: string
) {
    // Verificar se a publicação existe
    const [publicacoes] = await conexao.execute<RowDataPacket[]>(
        'SELECT id, usuario_id, status FROM publicacoes WHERE id = ?',
        [publicacao_id]
    );

    if (publicacoes.length === 0) {
        throw new Error('Publicação não encontrada.');
    }

    const publicacao = publicacoes[0];

    // Impedir denúncia da própria publicação
    if (publicacao.usuario_id === usuario_id) {
        throw new Error('Você não pode denunciar sua própria publicação.');
    }

    // Impedir denúncia de publicação removida
    if (publicacao.status === 'removido') {
        throw new Error('Não é possível denunciar uma publicação removida.');
    }

    // Verificar se já existe denúncia pendente do mesmo usuário
    const [denunciasExistentes] = await conexao.execute<RowDataPacket[]>(
        `SELECT id FROM denuncias
         WHERE usuario_id = ?
         AND publicacao_id = ?
         AND status = 'pendente'`,
        [usuario_id, publicacao_id]
    );

    if (denunciasExistentes.length > 0) {
        throw new Error('Você já denunciou esta publicação.');
    }

    // Inserir denúncia no banco
    await conexao.execute(
        `INSERT INTO denuncias
        (usuario_id, publicacao_id, motivo, descricao)
        VALUES (?, ?, ?, ?)`,
        [usuario_id, publicacao_id, motivo, descricao || null]
    );
}


// Listar denúncias realizadas pelo usuário
export async function listarDenunciasUsuario(usuario_id: number) {
    const [denuncias] = await conexao.execute<RowDataPacket[]>(
        `SELECT
            d.id,
            d.publicacao_id,
            d.motivo,
            d.descricao,
            d.status,
            d.criada_em,
            p.titulo AS titulo_publicacao
        FROM denuncias d
        INNER JOIN publicacoes p ON d.publicacao_id = p.id
        WHERE d.usuario_id = ?
        ORDER BY d.criada_em DESC`,
        [usuario_id]
    );

    return denuncias;
}