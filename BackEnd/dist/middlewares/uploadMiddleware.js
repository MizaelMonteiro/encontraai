"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verificarProprietario = verificarProprietario;
exports.processarUpload = processarUpload;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const database_1 = __importDefault(require("../config/database"));
const diretorio = path_1.default.resolve('uploads/publicacoes');
// Cria o diretório caso ele ainda não exista
if (!fs_1.default.existsSync(diretorio)) {
    fs_1.default.mkdirSync(diretorio, { recursive: true });
}
const armazenamento = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, diretorio);
    },
    filename: (req, file, cb) => {
        const nomeUnico = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        const extensao = path_1.default.extname(file.originalname).toLowerCase();
        cb(null, `${nomeUnico}${extensao}`);
    }
});
const upload = (0, multer_1.default)({
    storage: armazenamento,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const tiposPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];
        if (tiposPermitidos.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Formato de imagem não permitido.'));
        }
    }
});
// Verifica se o usuário é proprietário da publicação
async function verificarProprietario(req, res, next) {
    try {
        const id = Number(req.params.id);
        const [publicacoes] = await database_1.default.execute(`SELECT id FROM publicacoes
             WHERE id = ? AND usuario_id = ? AND status != 'removido'`, [id, req.usuario.id]);
        if (publicacoes.length === 0) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para modificá-la.'
            });
        }
        next();
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao verificar publicação.'
        });
    }
}
// Processa o upload e trata possíveis erros
function processarUpload(req, res, next) {
    upload.array('imagens', 5)(req, res, (erro) => {
        if (erro) {
            return res.status(400).json({
                mensagem: erro.message || 'Erro ao enviar imagens.'
            });
        }
        next();
    });
}
exports.default = upload;
