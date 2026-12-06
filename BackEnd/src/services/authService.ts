import conexao from '../config/database';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';

interface UsuarioBanco extends RowDataPacket {
    id: number;
    nome: string;
    email: string;
    senha: string;
    tipo: 'usuario' | 'administrador';
}

interface DadosLogin {
    email: string;
    senha: string;
}

async function realizarLogin(dados: DadosLogin) {

    const { email, senha } = dados;

    // Busca o usuário pelo e-mail
    const [usuarios] = await conexao.execute<UsuarioBanco[]>(
        'SELECT id, nome, email, senha, tipo FROM usuarios WHERE email = ?',
        [email]
    );

    // Verifica se o usuário existe
    if (usuarios.length === 0) {
        return null;
    }

    const usuario = usuarios[0];

    // Compara a senha informada com o hash armazenado
    const senhaValida = await bcrypt.compare(
        senha,
        usuario.senha
    );

    if (!senhaValida) {
        return null;
    }

    // Verifica se a chave JWT está configurada
    const chaveSecreta = process.env.JWT_SECRET;

    if (!chaveSecreta) {
        throw new Error('JWT_SECRET não configurada.');
    }

    // Gera o token
    const token = jwt.sign(
        {
            id: usuario.id,
            email: usuario.email,
            tipo: usuario.tipo
        },
        chaveSecreta,
        {
            expiresIn: '1h'
        }
    );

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

export default {
    realizarLogin
};