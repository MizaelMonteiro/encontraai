"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const publicacoesService_1 = __importDefault(require("../services/publicacoesService"));
async function criar(req, res) {
    try {
        const { categoria_id, tipo, titulo, descricao, data_ocorrencia, local } = req.body;
        if (!categoria_id ||
            !tipo ||
            !titulo ||
            !descricao ||
            !data_ocorrencia ||
            !local) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }
        if (!['perdido', 'encontrado'].includes(tipo)) {
            return res.status(400).json({
                mensagem: 'O tipo deve ser perdido ou encontrado.'
            });
        }
        const publicacao = await publicacoesService_1.default.criarPublicacao({
            usuario_id: req.usuario.id,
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
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro interno ao criar publicação.'
        });
    }
}
async function listar(req, res) {
    try {
        const { busca, categoria_id, local, data_inicio, data_fim, tipo, status } = req.query;
        const filtros = {
            busca: busca ? String(busca).trim() : undefined,
            categoria_id: categoria_id ? Number(categoria_id) : undefined,
            local: local ? String(local).trim() : undefined,
            data_inicio: data_inicio ? String(data_inicio) : undefined,
            data_fim: data_fim ? String(data_fim) : undefined,
            tipo: tipo ? String(tipo) : undefined,
            status: status ? String(status) : undefined
        };
        if (filtros.categoria_id !== undefined &&
            (!Number.isInteger(filtros.categoria_id) || filtros.categoria_id <= 0)) {
            return res.status(400).json({
                mensagem: 'Categoria inválida.'
            });
        }
        if (filtros.tipo !== undefined &&
            !['perdido', 'encontrado'].includes(filtros.tipo)) {
            return res.status(400).json({
                mensagem: 'Tipo de publicação inválido.'
            });
        }
        if (filtros.status !== undefined &&
            !['ativo', 'em_negociacao', 'recuperado'].includes(filtros.status)) {
            return res.status(400).json({
                mensagem: 'Status inválido.'
            });
        }
        const validarData = (data) => !data || /^\d{4}-\d{2}-\d{2}$/.test(data);
        if (!validarData(filtros.data_inicio) ||
            !validarData(filtros.data_fim)) {
            return res.status(400).json({
                mensagem: 'Formato de data inválido. Utilize AAAA-MM-DD.'
            });
        }
        if (filtros.data_inicio &&
            filtros.data_fim &&
            filtros.data_inicio > filtros.data_fim) {
            return res.status(400).json({
                mensagem: 'A data inicial não pode ser posterior à data final.'
            });
        }
        const publicacoes = await publicacoesService_1.default.listarPublicacoes(filtros);
        return res.status(200).json(publicacoes);
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao listar publicações.'
        });
    }
}
async function buscarPorId(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador de publicação inválido.'
            });
        }
        const publicacao = await publicacoesService_1.default.buscarPublicacaoPorId(id);
        if (!publicacao) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada.'
            });
        }
        return res.status(200).json(publicacao);
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao consultar publicação.'
        });
    }
}
async function editar(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }
        const atualizado = await publicacoesService_1.default.editarPublicacao(id, req.usuario.id, req.body);
        if (!atualizado) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para editá-la.'
            });
        }
        return res.status(200).json({
            mensagem: 'Publicação atualizada com sucesso!'
        });
    }
    catch (erro) {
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
async function excluir(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }
        const excluida = await publicacoesService_1.default.excluirPublicacao(id, req.usuario.id);
        if (!excluida) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para excluí-la.'
            });
        }
        return res.status(200).json({
            mensagem: 'Publicação removida com sucesso!'
        });
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao excluir publicação.'
        });
    }
}
async function alterarStatus(req, res) {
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
        const atualizado = await publicacoesService_1.default.atualizarStatus(id, req.usuario.id, status);
        if (!atualizado) {
            return res.status(404).json({
                mensagem: 'Publicação não encontrada ou você não tem permissão para alterá-la.'
            });
        }
        return res.status(200).json({
            mensagem: 'Status atualizado com sucesso!'
        });
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao atualizar status.'
        });
    }
}
async function enviarImagens(req, res) {
    try {
        const arquivos = req.files;
        if (!arquivos || arquivos.length === 0) {
            return res.status(400).json({
                mensagem: 'Selecione pelo menos uma imagem.'
            });
        }
        const imagens = await publicacoesService_1.default.salvarImagens(Number(req.params.id), arquivos);
        return res.status(201).json({
            mensagem: 'Imagens enviadas com sucesso!',
            imagens
        });
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao salvar imagens.'
        });
    }
}
async function consultarImagens(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }
        const imagens = await publicacoesService_1.default.listarImagens(id);
        return res.status(200).json(imagens);
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao consultar imagens.'
        });
    }
}
async function minhasPublicacoes(req, res) {
    try {
        const publicacoes = await publicacoesService_1.default.listarPublicacoesUsuario(req.usuario.id);
        return res.status(200).json(publicacoes);
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao consultar suas publicações.'
        });
    }
}
exports.default = {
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
