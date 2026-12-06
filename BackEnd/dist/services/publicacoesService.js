"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
async function criarPublicacao(dados) {
    const { usuario_id, categoria_id, tipo, titulo, descricao, data_ocorrencia, local } = dados;
    const [resultado] = await database_1.default.execute(`INSERT INTO publicacoes
        (usuario_id, categoria_id, tipo, titulo, descricao, data_ocorrencia, local)
        VALUES (?, ?, ?, ?, ?, ?, ?)`, [
        usuario_id,
        categoria_id,
        tipo,
        titulo,
        descricao,
        data_ocorrencia,
        local
    ]);
    return {
        id: resultado.insertId,
        ...dados
    };
}
async function listarPublicacoes(filtros = {}) {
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
    const valores = [];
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
    const [publicacoes] = await database_1.default.execute(sql, valores);
    return publicacoes;
}
async function buscarPublicacaoPorId(id) {
    const [publicacoes] = await database_1.default.execute(`SELECT
            p.*,
            u.nome AS nome_usuario,
            c.nome AS nome_categoria
        FROM publicacoes p
        INNER JOIN usuarios u ON p.usuario_id = u.id
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.id = ? AND p.status != 'removido'`, [id]);
    if (publicacoes.length === 0) {
        return null;
    }
    return publicacoes[0];
}
async function editarPublicacao(id, usuario_id, dados) {
    const camposPermitidos = [
        'categoria_id',
        'tipo',
        'titulo',
        'descricao',
        'data_ocorrencia',
        'local'
    ];
    const campos = Object.keys(dados).filter(campo => camposPermitidos.includes(campo) && dados[campo] !== undefined);
    if (campos.length === 0) {
        throw new Error('Nenhum campo válido para atualização.');
    }
    const valores = campos.map(campo => dados[campo]);
    const atualizacoes = campos.map(campo => `${campo} = ?`).join(', ');
    const [resultado] = await database_1.default.execute(`UPDATE publicacoes
         SET ${atualizacoes}
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`, [...valores, id, usuario_id]);
    return resultado.affectedRows > 0;
}
async function excluirPublicacao(id, usuario_id) {
    const [resultado] = await database_1.default.execute(`UPDATE publicacoes
         SET status = 'removido'
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`, [id, usuario_id]);
    return resultado.affectedRows > 0;
}
async function atualizarStatus(id, usuario_id, status) {
    const [resultado] = await database_1.default.execute(`UPDATE publicacoes
         SET status = ?
         WHERE id = ? AND usuario_id = ? AND status != 'removido'`, [status, id, usuario_id]);
    return resultado.affectedRows > 0;
}
async function salvarImagens(publicacao_id, arquivos) {
    for (const arquivo of arquivos) {
        await database_1.default.execute(`INSERT INTO imagens_publicacao
            (publicacao_id, caminho_imagem)
            VALUES (?, ?)`, [
            publicacao_id,
            `/uploads/publicacoes/${arquivo.filename}`
        ]);
    }
    return arquivos.map(arquivo => ({
        caminho: `/uploads/publicacoes/${arquivo.filename}`
    }));
}
async function listarImagens(publicacao_id) {
    const [imagens] = await database_1.default.execute(`SELECT id, caminho_imagem, criado_em
         FROM imagens_publicacao
         WHERE publicacao_id = ?
         ORDER BY criado_em DESC`, [publicacao_id]);
    return imagens;
}
async function listarPublicacoesUsuario(usuario_id) {
    const [publicacoes] = await database_1.default.execute(`SELECT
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
        ORDER BY p.criado_em DESC`, [usuario_id]);
    return publicacoes;
}
exports.default = {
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
