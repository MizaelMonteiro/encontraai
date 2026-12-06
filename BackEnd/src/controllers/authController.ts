import { Request, Response } from 'express';

import authService from '../services/authService';

async function login(req: Request, res: Response) {

    try {

        const { email, senha } = req.body;

        // Verifica se os campos foram preenchidos
        if (!email || !senha) {
            return res.status(400).json({
                mensagem: 'Informe o e-mail e a senha.'
            });
        }

        // Realiza a autenticação
        const resultado = await authService.realizarLogin({
            email: email.trim().toLowerCase(),
            senha
        });

        // Verifica as credenciais
        if (!resultado) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            ...resultado
        });

    } catch (erro) {

        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao realizar login.'
        });
    }
}

export default {
    login
};