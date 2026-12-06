"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = __importDefault(require("../controllers/authController"));
const authMiddleware_1 = __importDefault(require("../middlewares/authMiddleware"));
const router = (0, express_1.Router)();
router.post('/login', authController_1.default.login);
router.get('/verificar', authMiddleware_1.default, (req, res) => {
    return res.json({
        mensagem: 'Usuário autenticado!',
        usuario: req.usuario
    });
});
exports.default = router;
