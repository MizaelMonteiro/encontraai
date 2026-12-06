import conexao from '../config/database';
import bcrypt from 'bcrypt';

interface UsuarioCadastro {
    nome: string;
    email: string;
    senha: string;
}

async function cadastrarUsuario(dados: UsuarioCadastro) {

    const { nome, email, senha } = dados;

    // Verifica se o e-mail já está cadastrado
    const [usuarios]: any = await conexao.execute(
        'SELECT id FROM usuarios WHERE email = ?',
        [email]
    );

    if (usuarios.length > 0) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    // Gera o hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Insere o usuário no banco
    const [resultado]: any = await conexao.execute(
        `INSERT INTO usuarios (nome, email, senha)
         VALUES (?, ?, ?)`,
        [nome, email, senhaHash]
    );

    return {
        id: resultado.insertId,
        nome,
        email
    };
}

export default {
    cadastrarUsuario
};