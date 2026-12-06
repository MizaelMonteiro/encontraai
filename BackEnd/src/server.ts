import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';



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



app.use('/api/usuarios', usuarioRoutes);
app.use('/uploads', express.static('uploads'));
app.use('/api/auth', authRoutes);
app.use('/api/publicacoes', publicacaoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/denuncias', denunciaRoutes);
app.use('/api/admin', adminRoutes);


app.get('/', (req, res) => {
    res.json({
        mensagem: 'TESTE NOVO - SERVER.TS ATUALIZADO'
    });
});




console.log('>>> ROTAS /api/denuncias REGISTRADAS <<<');


app.get('/teste-geral', (req, res) => {
    res.json({
    mensagem: 'Servidor funcionando corretamente!'
            });
});

app.get('/api/denuncias/teste-direto', (req, res) => {
    res.json({
        mensagem: 'Rota de denúncias funcionando diretamente no servidor!'
    });
});



async function iniciarServidor(): Promise<void> {
    try {
        const connection = await conexao.getConnection();

        console.log('Conexão com MySQL estabelecida!');

        connection.release();

        const PORT = process.env.PORT || 3000;



        app.listen(PORT, () => {
            console.log(`Servidor executando na porta ${PORT}`);
        });

    } catch (erro) {
        console.error('Erro ao conectar com MySQL:', erro);
    }
}

iniciarServidor();