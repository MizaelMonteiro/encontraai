import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

import conexao from './config/database';

import usuarioRoutes from './Routes/usuarioRoutes';
import publicacaoRoutes from './Routes/publicacaoRoutes';
import categoriaRoutes from './Routes/categoriaRoutes';
import denunciaRoutes from './Routes/denunciaRoutes';
import adminRoutes from './Routes/adminRoutes';
import authRoutes from './Routes/authRoutes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Arquivos enviados pelos usuários
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Rotas da API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/publicacoes', publicacaoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/denuncias', denunciaRoutes);
app.use('/api/admin', adminRoutes);

// Página inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API EncontraAí funcionando!'
    });
});

// Verificação de funcionamento
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        mensagem: 'Servidor funcionando corretamente!'
    });
});

async function iniciarServidor(): Promise<void> {
    try {
        const connection = await conexao.getConnection();

        console.log('Conexão com MySQL estabelecida!');

        connection.release();

        const PORT = Number(process.env.PORT) || 3000;

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Servidor executando na porta ${PORT}`);
        });

    } catch (erro) {
        console.error('Erro ao conectar com MySQL:', erro);
        process.exit(1);
    }
}

iniciarServidor();