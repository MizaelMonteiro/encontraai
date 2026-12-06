import multer from 'multer';
import path from 'path';
import fs from 'fs';

import { Request, Response, NextFunction } from 'express';
import conexao from '../config/database';

const diretorio = path.resolve('uploads/publicacoes');

// Cria o diretório caso ele ainda não exista
if (!fs.existsSync(diretorio)) {
    fs.mkdirSync(diretorio, { recursive: true });
}

const armazenamento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, diretorio);
    },

    filename: (req, file, cb) => {
        const nomeUnico = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        const extensao = path.extname(file.originalname).toLowerCase();

        cb(null, `${nomeUnico}${extensao}`);
    }
});

const upload = multer({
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
        } else {
            cb(new Error('Formato de imagem não permitido.'));
        }
    }
});


// Verifica se o usuário é proprietário da publicação
export async function verificarProprietario(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id = Number(req.params.id);

        const [publicacoes]: any = await conexao.execute(
            `SELECT id FROM publicacoes
             WHERE id = ? AND usuario_id = ? AND status != 'removido'`,
            [id, req.usuario!.id]
        );

        if (publicacoes.length === 0) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para modificá-la.'
            });
        }

        next();

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao verificar publicação.'
        });
    }
}

// Processa o upload e trata possíveis erros
export function processarUpload(
    req: Request,
    res: Response,
    next: NextFunction
) {
    upload.array('imagens', 5)(req, res, (erro: any) => {
        if (erro) {
            return res.status(400).json({
                mensagem: erro.message || 'Erro ao enviar imagens.'
            });
        }

        next();
    });
}

export default upload;