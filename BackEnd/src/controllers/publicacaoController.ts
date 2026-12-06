import { Request, Response } from 'express';
import publicacaoService from '../services/publicacoesService';

async function criar(req: Request, res: Response) {
    try {
        const {
            categoria_id,
            tipo,
            titulo,
            descricao,
            data_ocorrencia,
            local
        } = req.body;

        if (
            !categoria_id ||
            !tipo ||
            !titulo ||
            !descricao ||
            !data_ocorrencia ||
            !local
        ) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        if (!['perdido', 'encontrado'].includes(tipo)) {
            return res.status(400).json({
                mensagem: 'O tipo deve ser perdido ou encontrado.'
            });
        }

        const publicacao = await publicacaoService.criarPublicacao({
            usuario_id: req.usuario!.id,
            categoria_id,
            tipo,
            titulo,
            descricao,
            data_ocorrencia,
            local
        });

        return res.status(201).json({
            mensagem: 'Publicação criada com sucesso!',
            publicacao
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao criar publicação.'
        });
    }
}

async function listar(req: Request, res: Response) {
    try {
        const {
            busca,
            categoria_id,
            local,
            data_inicio,
            data_fim,
            tipo,
            status
        } = req.query;

        const filtros = {
            busca: busca ? String(busca).trim() : undefined,
            categoria_id: categoria_id ? Number(categoria_id) : undefined,
            local: local ? String(local).trim() : undefined,
            data_inicio: data_inicio ? String(data_inicio) : undefined,
            data_fim: data_fim ? String(data_fim) : undefined,
            tipo: tipo ? String(tipo) as 'perdido' | 'encontrado' : undefined,
            status: status ? String(status) as 'ativo' | 'em_negociacao' | 'recuperado' : undefined
        };

        if (
            filtros.categoria_id !== undefined &&
            (!Number.isInteger(filtros.categoria_id) || filtros.categoria_id <= 0)
        ) {
            return res.status(400).json({
                mensagem: 'Categoria inválida.'
            });
        }

        if (
            filtros.tipo !== undefined &&
            !['perdido', 'encontrado'].includes(filtros.tipo)
        ) {
            return res.status(400).json({
                mensagem: 'Tipo de publicação inválido.'
            });
        }

        if (
            filtros.status !== undefined &&
            !['ativo', 'em_negociacao', 'recuperado'].includes(filtros.status)
        ) {
            return res.status(400).json({
                mensagem: 'Status inválido.'
            });
        }

        const validarData = (data?: string) =>
            !data || /^\d{4}-\d{2}-\d{2}$/.test(data);

        if (
            !validarData(filtros.data_inicio) ||
            !validarData(filtros.data_fim)
        ) {
            return res.status(400).json({
                mensagem: 'Formato de data inválido. Utilize AAAA-MM-DD.'
            });
        }

        if (
            filtros.data_inicio &&
            filtros.data_fim &&
            filtros.data_inicio > filtros.data_fim
        ) {
            return res.status(400).json({
                mensagem: 'A data inicial não pode ser posterior à data final.'
            });
        }

        const publicacoes = await publicacaoService.listarPublicacoes(filtros);

        return res.status(200).json(publicacoes);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao listar publicações.'
        });
    }
}

async function buscarPorId(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador de publicação inválido.'
            });
        }

        const publicacao = await publicacaoService.buscarPublicacaoPorId(id);

        if (!publicacao) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada.'
            });
        }

        return res.status(200).json(publicacao);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar publicação.'
        });
    }
}

async function editar(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }

        const atualizado = await publicacaoService.editarPublicacao(
            id,
            req.usuario!.id,
            req.body
        );

        if (!atualizado) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para editá-la.'
            });
        }

        return res.status(200).json({
            mensagem: 'Publicação atualizada com sucesso!'
        });

    } catch (erro: any) {
        if (erro.message === 'Nenhum campo válido para atualização.') {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao editar publicação.'
        });
    }
}

async function excluir(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }

        const excluida = await publicacaoService.excluirPublicacao(
            id,
            req.usuario!.id
        );

        if (!excluida) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para excluí-la.'
            });
        }

        return res.status(200).json({
            mensagem: 'Publicação removida com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao excluir publicação.'
        });
    }
}

async function alterarStatus(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }

        const statusPermitidos = [
            'ativo',
            'em_negociacao',
            'recuperado'
        ];

        if (!statusPermitidos.includes(status)) {
            return res.status(400).json({
                mensagem: 'Status informado inválido.'
            });
        }

        const atualizado = await publicacaoService.atualizarStatus(
            id,
            req.usuario!.id,
            status
        );

        if (!atualizado) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para alterá-la.'
            });
        }

        return res.status(200).json({
            mensagem: 'Status atualizado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao atualizar status.'
        });
    }
}

async function enviarImagens(req: Request, res: Response) {
    try {
        const arquivos = req.files as Express.Multer.File[];

        if (!arquivos || arquivos.length === 0) {
            return res.status(400).json({
                mensagem: 'Selecione pelo menos uma imagem.'
            });
        }

        const imagens = await publicacaoService.salvarImagens(
            Number(req.params.id),
            arquivos
        );

        return res.status(201).json({
            mensagem: 'Imagens enviadas com sucesso!',
            imagens
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao salvar imagens.'
        });
    }
}

async function consultarImagens(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }

        const imagens = await publicacaoService.listarImagens(id);

        return res.status(200).json(imagens);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar imagens.'
        });
    }
}

async function minhasPublicacoes(req: Request, res: Response) {
    try {
        const publicacoes = await publicacaoService.listarPublicacoesUsuario(
            req.usuario!.id
        );

        return res.status(200).json(publicacoes);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar suas publicações.'
        });
    }
}

export default {
    criar,
    listar,
    buscarPorId,
    editar,
    excluir,
    alterarStatus,
    enviarImagens,
    consultarImagens,
    minhasPublicacoes


};