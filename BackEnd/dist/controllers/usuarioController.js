"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const usuarioService_1 = __importDefault(require("../services/usuarioService"));
async function cadastrar(req, res) {
    try {
        const { nome, email, senha } = req.body;
        // Validação dos campos
        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }
        // Cadastro do usuário
        const usuario = await usuarioService_1.default.cadastrarUsuario({
            nome,
            email,
            senha
        });
        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario
        });
    }
    catch (erro) {
        if (erro.message === 'Este e-mail já está cadastrado.') {
            return res.status(409).json({
                mensagem: erro.message
            });
        }
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar usuário.'
        });
    }
}
exports.default = {
    cadastrar
};
