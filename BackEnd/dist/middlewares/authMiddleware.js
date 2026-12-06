"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function autenticar(req, res, next) {
    const autorizacao = req.headers.authorization;
    // Verifica se o token foi enviado
    if (!autorizacao) {
        return res.status(401).json({
            mensagem: 'Token de autenticação não informado.'
        });
    }
    // Extrai o token do cabeçalho
    const partes = autorizacao.split(' ');
    if (partes.length !== 2 || partes[0] !== 'Bearer') {
        return res.status(401).json({
            mensagem: 'Formato de token inválido.'
        });
    }
    const token = partes[1];
    const chaveSecreta = process.env.JWT_SECRET;
    if (!chaveSecreta) {
        return res.status(500).json({
            mensagem: 'Configuração de autenticação indisponível.'
        });
    }
    try {
        // Verifica a validade do token
        const dados = jsonwebtoken_1.default.verify(token, chaveSecreta);
        // Verifica a estrutura do payload
        if (typeof dados.id !== 'number' ||
            typeof dados.email !== 'string' ||
            !['usuario', 'administrador'].includes(dados.tipo)) {
            return res.status(401).json({
                mensagem: 'Token inválido.'
            });
        }
        // Armazena os dados do usuário na requisição
        req.usuario = {
            id: dados.id,
            email: dados.email,
            tipo: dados.tipo
        };
        next();
    }
    catch {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
}
exports.default = autenticar;
