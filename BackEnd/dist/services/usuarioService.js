"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
const bcrypt_1 = __importDefault(require("bcrypt"));
async function cadastrarUsuario(dados) {
    const { nome, email, senha } = dados;
    // Verifica se o e-mail já está cadastrado
    const [usuarios] = await database_1.default.execute('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (usuarios.length > 0) {
        throw new Error('Este e-mail já está cadastrado.');
    }
    // Gera o hash da senha
    const senhaHash = await bcrypt_1.default.hash(senha, 10);
    // Insere o usuário no banco
    const [resultado] = await database_1.default.execute(`INSERT INTO usuarios (nome, email, senha)
         VALUES (?, ?, ?)`, [nome, email, senhaHash]);
    return {
        id: resultado.insertId,
        nome,
        email
    };
}
exports.default = {
    cadastrarUsuario
};
