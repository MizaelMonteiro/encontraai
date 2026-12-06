"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const denunciaController_1 = __importDefault(require("../controllers/denunciaController"));
const authMiddleware_1 = __importDefault(require("../middlewares/authMiddleware"));
const router = (0, express_1.Router)();
console.log('>>> ARQUIVO denunciaRoutes.ts FOI CARREGADO <<<');
// Registrar uma denúncia
router.post('/', authMiddleware_1.default, denunciaController_1.default.criar);
// Consultar denúncias realizadas pelo usuário
router.get('/minhas', authMiddleware_1.default, denunciaController_1.default.minhasDenuncias);
router.get('/teste', (req, res) => {
    console.log('>>> ROTA DE TESTE FOI ACESSADA <<<');
    res.status(200).json({
        mensagem: 'Rota de denúncias funcionando!'
    });
});
exports.default = router;
