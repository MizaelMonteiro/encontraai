import { Router } from 'express';
import publicacaoController from '../controllers/publicacaoController';
import autenticar from  '../middlewares/authMiddleware';
import {
    verificarProprietario,
    processarUpload
} from '../middlewares/uploadMiddleware';

const router = Router();

// Listar publicações
router.get('/', publicacaoController.listar);


router.get('/minhas', autenticar, publicacaoController.minhasPublicacoes);

// Consultar publicação específica
router.get('/:id', publicacaoController.buscarPorId);

// Criar publicação (exige autenticação)
router.post('/', autenticar, publicacaoController.criar);

// Editar publicação
router.put('/:id', autenticar, publicacaoController.editar);

// Excluir publicação
router.delete('/:id', autenticar, publicacaoController.excluir);

// Atualizar status
router.patch('/:id/status', autenticar, publicacaoController.alterarStatus);

// Enviar imagens para uma publicação
router.post(
    '/:id/imagens',
    autenticar,
    verificarProprietario,
    processarUpload,
    publicacaoController.enviarImagens
);

// Consultar imagens de uma publicação
router.get(
    '/:id/imagens',
    publicacaoController.consultarImagens
);

export default router;