"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const authService_1 = __importDefault(require("../services/authService"));
async function login(req, res) {
    try {
        const { email, senha } = req.body;
        // Verifica se os campos foram preenchidos
        if (!email || !senha) {
            return res.status(400).json({
                mensagem: 'Informe o e-mail e a senha.'
            });
        }
        // Realiza a autenticação
        const resultado = await authService_1.default.realizarLogin({
            email: email.trim().toLowerCase(),
            senha
        });
        // Verifica as credenciais
        if (!resultado) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }
        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            ...resultado
        });
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro interno ao realizar login.'
        });
    }
}
exports.default = {
    login
};
