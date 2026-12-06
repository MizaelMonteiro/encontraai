import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

interface DadosToken extends JwtPayload {
    id: number;
    email: string;
    tipo: 'usuario' | 'administrador';
}

function autenticar(
    req: Request,
    res: Response,
    next: NextFunction
) {

    const autorizacao = req.headers.authorization;

    // Verifica se o token foi enviado
    if (!autorizacao) {
        return res.status(401).json({
            mensagem: 'Token de autenticação não informado.'
        });
    }

    // Extrai o token do cabeçalho
    const partes = autorizacao.split(' ');

    if (partes.length !== 2 || partes[0] !== 'Bearer') {
        return res.status(401).json({
            mensagem: 'Formato de token inválido.'
        });
    }

    const token = partes[1];

    const chaveSecreta = process.env.JWT_SECRET;

    if (!chaveSecreta) {
        return res.status(500).json({
            mensagem: 'Configuração de autenticação indisponível.'
        });
    }

    try {

        // Verifica a validade do token
        const dados = jwt.verify(
            token,
            chaveSecreta
        ) as DadosToken;

        // Verifica a estrutura do payload
        if (
            typeof dados.id !== 'number' ||
            typeof dados.email !== 'string' ||
            !['usuario', 'administrador'].includes(dados.tipo)
        ) {
            return res.status(401).json({
                mensagem: 'Token inválido.'
            });
        }

        // Armazena os dados do usuário na requisição
        req.usuario = {
            id: dados.id,
            email: dados.email,
            tipo: dados.tipo
        };

        next();

    } catch {

        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
}

export default autenticar;