import { Request, Response } from 'express';

import {
    listarTodasDenuncias,
    atualizarStatusDenuncia,
    removerPublicacao
} from '../services/adminService';

const adminController = {

    // Listar todas as denúncias
    async listarDenuncias(req: Request, res: Response): Promise<void> {
        try {

            const denuncias = await listarTodasDenuncias();

            res.status(200).json(denuncias);

        } catch (erro) {

            console.error('Erro ao listar denúncias:', erro);

            res.status(500).json({
                mensagem: 'Erro ao consultar denúncias.'
            });
        }
    },


    // Atualizar status de uma denúncia
    async atualizarStatus(req: Request, res: Response): Promise<void> {
        try {

            const id = Number(req.params.id);
            const { status } = req.body;

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({
                    mensagem: 'ID de denúncia inválido.'
                });
                return;
            }

            const statusPermitidos = [
                'pendente',
                'analisada',
                'resolvida'
            ];

            if (!statusPermitidos.includes(status)) {
                res.status(400).json({
                    mensagem: 'Status de denúncia inválido.'
                });
                return;
            }

            const resultado = await atualizarStatusDenuncia(
                id,
                status
            );

            if (resultado === 0) {
                res.status(404).json({
                    mensagem: 'Denúncia não encontrada ou sem alterações.'
                });
                return;
            }

            res.status(200).json({
                mensagem: 'Status da denúncia atualizado com sucesso!'
            });

        } catch (erro) {

            console.error('Erro ao atualizar denúncia:', erro);

            res.status(500).json({
                mensagem: 'Erro ao atualizar status da denúncia.'
            });
        }
    },


    // Remover publicação inadequada
    async removerPublicacao(req: Request, res: Response): Promise<void> {
        try {

            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({
                    mensagem: 'ID de publicação inválido.'
                });
                return;
            }

            const resultado = await removerPublicacao(id);

            if (resultado === 0) {
                res.status(404).json({
                    mensagem: 'Publicação não encontrada ou já removida.'
                });
                return;
            }

            res.status(200).json({
                mensagem: 'Publicação removida com sucesso!'
            });

        } catch (erro) {

            console.error('Erro ao remover publicação:', erro);

            res.status(500).json({
                mensagem: 'Erro ao remover publicação.'
            });
        }
    }

};

export default adminController;