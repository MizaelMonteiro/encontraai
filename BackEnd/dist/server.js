"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = __importDefault(require("./config/database"));
const usuarioRoutes_1 = __importDefault(require("./Routes/usuarioRoutes"));
const publicacaoRoutes_1 = __importDefault(require("./Routes/publicacaoRoutes"));
const categoriaRoutes_1 = __importDefault(require("./Routes/categoriaRoutes"));
const denunciaRoutes_1 = __importDefault(require("./Routes/denunciaRoutes"));
const authRoutes_1 = __importDefault(require("./Routes/authRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use('/api/usuarios', usuarioRoutes_1.default);
app.use('/uploads', express_1.default.static('uploads'));
app.use('/api/auth', authRoutes_1.default);
app.use('/api/publicacoes', publicacaoRoutes_1.default);
app.use('/api/categorias', categoriaRoutes_1.default);
app.use('/api/denuncias', denunciaRoutes_1.default);
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API do EncontraAí funcionando!'
    });
});
console.log('>>> ROTAS /api/denuncias REGISTRADAS <<<');
async function iniciarServidor() {
    try {
        const connection = await database_1.default.getConnection();
        console.log('Conexão com MySQL estabelecida!');
        connection.release();
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Servidor executando na porta ${PORT}`);
        });
    }
    catch (erro) {
        console.error('Erro ao conectar com MySQL:', erro);
    }
}
iniciarServidor();
