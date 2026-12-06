import conexao from '../config/database';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

interface DadosPublicacao {
    usuario_id: number;
    categoria_id: number;
    tipo: 'perdido' | 'encontrado';
    titulo: string;
    descricao: string;
    data_ocorrencia: string;
    local: string;
}

interface FiltrosPublicacao {
    busca?: string;
    categoria_id?: number;
    local?: string;
    data_inicio?: string;
    data_fim?: string;
    tipo?: 'perdido' | 'encontrado';
    status?: 'ativo' | 'em_negociacao' | 'recuperado';
}

async function criarPublicacao(dados: DadosPublicacao) {
    const {
        usuario_id,
        categoria_id,
        tipo,
        titulo,
        descricao,
        data_ocorrencia,
        local
    } = dados;

    const [resultado] = await conexao.execute<ResultSetHeader>(
        `INSERT INTO publicacoes
        (usuario_id, categoria_id, tipo, titulo, descricao, data_ocorrencia, local)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            usuario_id,
            categoria_id,
            tipo,
            titulo,
            descricao,
            data_ocorrencia,
            local
        ]
    );

    return {
        id: resultado.insertId,
        ...dados
    };
}

async function listarPublicacoes(filtros: FiltrosPublicacao = {}) {
    let sql = `
        SELECT
            p.id,
            p.tipo,
            p.titulo,
            p.descricao,
            p.data_ocorrencia,
            p.local,
            p.status,
            p.criado_em,
            u.nome AS nome_usuario,
            c.nome AS nome_categoria
        FROM publicacoes p
        INNER JOIN usuarios u ON p.usuario_id = u.id
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.status != 'removido'
    `;

    const valores: any[] = [];

    if (filtros.busca) {
        sql += ` AND (p.titulo LIKE ? OR p.descricao LIKE ?)`;
        valores.push(`%${filtros.busca}%`, `%${filtros.busca}%`);
    }

    if (filtros.categoria_id) {
        sql += ` AND p.categoria_id = ?`;
        valores.push(filtros.categoria_id);
    }

    if (filtros.local) {
        sql += ` AND p.local LIKE ?`;
        valores.push(`%${filtros.local}%`);
    }

    if (filtros.data_inicio) {
        sql += ` AND p.data_ocorrencia >= ?`;
        valores.push(filtros.data_inicio);
    }

    if (filtros.data_fim) {
        sql += ` AND p.data_ocorrencia <= ?`;
        valores.push(filtros.data_fim);
    }

    if (filtros.tipo) {
        sql += ` AND p.tipo = ?`;
        valores.push(filtros.tipo);
    }

    if (filtros.status) {
        sql += ` AND p.status = ?`;
        valores.push(filtros.status);
    }

    sql += ` ORDER BY p.criado_em DESC`;

    const [publicacoes] = await conexao.execute<RowDataPacket[]>(
        sql,
        valores
    );

    return publicacoes;
}

async function buscarPublicacaoPorId(id: number) {
    const [publicacoes] = await conexao.execute<RowDataPacket[]>(
        `SELECT
            p.*,
            u.nome AS nome_usuario,
            c.nome AS nome_categoria
        FROM publicacoes p
        INNER JOIN usuarios u ON p.usuario_id = u.id
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.id = ? AND p.status != 'removido'`,
        [id]
    );

    if (publicacoes.length === 0) {
        return null;
    }

    return publicacoes[0];
}

async function editarPublicacao(
    id: number,
    usuario_id: number,
    dados: Partial<DadosPublicacao>
) {
    const camposPermitidos = [
        'categoria_id',
        'tipo',
        'titulo',
        'descricao',
        'data_ocorrencia',
        'local'
    ];

    const campos = (Object.keys(dados) as (keyof DadosPublicacao)[]).filter(
        campo => camposPermitidos.includes(campo) && dados[campo] !== undefined
    );



    if (campos.length === 0) {
        throw new Error('Nenhum campo válido para atualização.');
    }

    const valores = campos.map(campo => dados[campo]!);

    const atualizacoes = campos.map(campo => `${campo} = ?`).join(', ');

    const [resultado] = await conexao.execute<ResultSetHeader>(
        `UPDATE publicacoes
         SET ${atualizacoes}
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`,
        [...valores, id, usuario_id]
    );

    return resultado.affectedRows > 0;
}

async function excluirPublicacao(id: number, usuario_id: number) {
    const [resultado] = await conexao.execute<ResultSetHeader>(
        `UPDATE publicacoes
         SET status = 'removido'
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`,
        [id, usuario_id]
    );

    return resultado.affectedRows > 0;
}

async function atualizarStatus(
    id: number,
    usuario_id: number,
    status: 'ativo' | 'em_negociacao' | 'recuperado'
) {
    const [resultado] = await conexao.execute<ResultSetHeader>(
        `UPDATE publicacoes
         SET status = ?
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`,
        [status, id, usuario_id]
    );

    return resultado.affectedRows > 0;
}


async function salvarImagens(
    publicacao_id: number,
    arquivos: Express.Multer.File[]
) {
    for (const arquivo of arquivos) {
        await conexao.execute(
            `INSERT INTO imagens_publicacao
            (publicacao_id, caminho_imagem)
            VALUES (?, ?)`,
            [
                publicacao_id,
                `/uploads/publicacoes/${arquivo.filename}`
            ]
        );
    }

    return arquivos.map(arquivo => ({
        caminho: `/uploads/publicacoes/${arquivo.filename}`
    }));
}

async function listarImagens(publicacao_id: number) {
    const [imagens] = await conexao.execute<RowDataPacket[]>(
        `SELECT id, caminho_imagem, criado_em
         FROM imagens_publicacao
         WHERE publicacao_id = ?
         ORDER BY criado_em DESC`,
        [publicacao_id]
    );

    return imagens;
}

async function listarPublicacoesUsuario(usuario_id: number) {
    const [publicacoes] = await conexao.execute<RowDataPacket[]>(
        `SELECT
            p.id,
            p.tipo,
            p.titulo,
            p.descricao,
            p.data_ocorrencia,
            p.local,
            p.status,
            p.criado_em,
            c.nome AS nome_categoria
        FROM publicacoes p
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.usuario_id = ?
        ORDER BY p.criado_em DESC`,
        [usuario_id]
    );

    return publicacoes;
}

export default {
    criarPublicacao,
    listarPublicacoes,
    buscarPublicacaoPorId,
    editarPublicacao,
    excluirPublicacao,
    atualizarStatus,
    salvarImagens,
    listarImagens,
    listarPublicacoesUsuario
};