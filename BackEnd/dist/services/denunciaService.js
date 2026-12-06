"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registrarDenuncia = registrarDenuncia;
exports.listarDenunciasUsuario = listarDenunciasUsuario;
const database_1 = __importDefault(require("../config/database"));
// Registrar uma denúncia
async function registrarDenuncia(usuario_id, publicacao_id, motivo, descricao) {
    // Verificar se a publicação existe
    const [publicacoes] = await database_1.default.execute('SELECT id, usuario_id, status FROM publicacoes WHERE id = ?', [publicacao_id]);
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
    const [denunciasExistentes] = await database_1.default.execute(`SELECT id FROM denuncias
         WHERE usuario_id = ?
         AND publicacao_id = ?
         AND status = 'pendente'`, [usuario_id, publicacao_id]);
    if (denunciasExistentes.length > 0) {
        throw new Error('Você já denunciou esta publicação.');
    }
    // Inserir denúncia no banco
    await database_1.default.execute(`INSERT INTO denuncias
        (usuario_id, publicacao_id, motivo, descricao)
        VALUES (?, ?, ?, ?)`, [usuario_id, publicacao_id, motivo, descricao || null]);
}
// Listar denúncias realizadas pelo usuário
async function listarDenunciasUsuario(usuario_id) {
    const [denuncias] = await database_1.default.execute(`SELECT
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
        ORDER BY d.criada_em DESC`, [usuario_id]);
    return denuncias;
}
