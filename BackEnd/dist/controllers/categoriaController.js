"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
async function listar(req, res) {
    try {
        const [categorias] = await database_1.default.execute(`SELECT id, nome
             FROM categorias
             ORDER BY nome ASC`);
        return res.status(200).json(categorias);
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao consultar categorias.'
        });
    }
}
exports.default = { listar };
