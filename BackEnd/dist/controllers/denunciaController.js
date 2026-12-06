"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const denunciaService_1 = require("../services/denunciaService");
const motivosPermitidos = [
    'Conteúdo inadequado',
    'Informações falsas',
    'Publicação duplicada',
    'Objeto não relacionado',
    'Outro'
];
const denunciaController = {
    // Registrar uma denúncia
    async criar(req, res) {
        try {
            const { publicacao_id, motivo, descricao } = req.body;
            const usuario_id = req.usuario.id;
            // Validar publicação
            if (!publicacao_id || !Number.isInteger(Number(publicacao_id))) {
                res.status(400).json({
                    mensagem: 'Informe um ID de publicação válido.'
                });
                return;
            }
            // Validar motivo
            if (!motivo || !motivosPermitidos.includes(motivo)) {
                res.status(400).json({
                    mensagem: 'Informe um motivo válido para a denúncia.'
                });
                return;
            }
            // Validar descrição, caso tenha sido informada
            if (descricao !== undefined && typeof descricao !== 'string') {
                res.status(400).json({
                    mensagem: 'A descrição deve ser um texto.'
                });
                return;
            }
            await (0, denunciaService_1.registrarDenuncia)(usuario_id, Number(publicacao_id), motivo, descricao);
            res.status(201).json({
                mensagem: 'Denúncia registrada com sucesso!'
            });
        }
        catch (erro) {
            const mensagem = erro.message || 'Erro ao registrar denúncia.';
            const status = mensagem === 'Publicação não encontrada.'
                ? 404
                : 400;
            res.status(status).json({
                mensagem
            });
        }
    },
    // Listar denúncias realizadas pelo usuário
    async minhasDenuncias(req, res) {
        try {
            const usuario_id = req.usuario.id;
            const denuncias = await (0, denunciaService_1.listarDenunciasUsuario)(usuario_id);
            res.status(200).json(denuncias);
        }
        catch (erro) {
            console.error('Erro ao consultar denúncias:', erro);
            res.status(500).json({
                mensagem: 'Erro interno ao consultar denúncias.'
            });
        }
    }
};
exports.default = denunciaController;
