"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
async function realizarLogin(dados) {
    const { email, senha } = dados;
    // Busca o usuário pelo e-mail
    const [usuarios] = await database_1.default.execute('SELECT id, nome, email, senha, tipo FROM usuarios WHERE email = ?', [email]);
    // Verifica se o usuário existe
    if (usuarios.length === 0) {
        return null;
    }
    const usuario = usuarios[0];
    // Compara a senha informada com o hash armazenado
    const senhaValida = await bcrypt_1.default.compare(senha, usuario.senha);
    if (!senhaValida) {
        return null;
    }
    // Verifica se a chave JWT está configurada
    const chaveSecreta = process.env.JWT_SECRET;
    if (!chaveSecreta) {
        throw new Error('JWT_SECRET não configurada.');
    }
    // Gera o token
    const token = jsonwebtoken_1.default.sign({
        id: usuario.id,
        email: usuario.email,
        tipo: usuario.tipo
    }, chaveSecreta, {
        expiresIn: '1h'
    });
    return {
        token,
        usuario: {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            tipo: usuario.tipo
        }
    };
}
exports.default = {
    realizarLogin
};
