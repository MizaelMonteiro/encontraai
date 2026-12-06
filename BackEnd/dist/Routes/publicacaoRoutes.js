"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const publicacaoController_1 = __importDefault(require("../controllers/publicacaoController"));
const authMiddleware_1 = __importDefault(require("../middlewares/authMiddleware"));
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const router = (0, express_1.Router)();
// Listar publicações
router.get('/', publicacaoController_1.default.listar);
router.get('/minhas', authMiddleware_1.default, publicacaoController_1.default.minhasPublicacoes);
// Consultar publicação específica
router.get('/:id', publicacaoController_1.default.buscarPorId);
// Criar publicação (exige autenticação)
router.post('/', authMiddleware_1.default, publicacaoController_1.default.criar);
// Editar publicação
router.put('/:id', authMiddleware_1.default, publicacaoController_1.default.editar);
// Excluir publicação
router.delete('/:id', authMiddleware_1.default, publicacaoController_1.default.excluir);
// Atualizar status
router.patch('/:id/status', authMiddleware_1.default, publicacaoController_1.default.alterarStatus);
// Enviar imagens para uma publicação
router.post('/:id/imagens', authMiddleware_1.default, uploadMiddleware_1.verificarProprietario, uploadMiddleware_1.processarUpload, publicacaoController_1.default.enviarImagens);
// Consultar imagens de uma publicação
router.get('/:id/imagens', publicacaoController_1.default.consultarImagens);
exports.default = router;
