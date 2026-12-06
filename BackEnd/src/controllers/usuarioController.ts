import { Request, Response } from 'express';

import usuarioService from '../services/usuarioService';

async function cadastrar(req: Request, res: Response) {

    try {

        const { nome, email, senha } = req.body;

        // Validação dos campos
        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        // Cadastro do usuário
        const usuario = await usuarioService.cadastrarUsuario({
            nome,
            email,
            senha
        });

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario
        });

    } catch (erro: any) {

        if (erro.message === 'Este e-mail já está cadastrado.') {
            return res.status(409).json({
                mensagem: erro.message
            });
        }

        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar usuário.'
        });
    }
}

export default {
    cadastrar
};