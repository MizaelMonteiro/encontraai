import { Request, Response } from 'express';
import conexao from '../config/database';
import { RowDataPacket } from 'mysql2';

async function listar(req: Request, res: Response) {
    try {
        const [categorias] = await conexao.execute<RowDataPacket[]>(
            `SELECT id, nome
             FROM categorias
             ORDER BY nome ASC`
        );

        return res.status(200).json(categorias);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar categorias.'
        });
    }
}

export default { listar };