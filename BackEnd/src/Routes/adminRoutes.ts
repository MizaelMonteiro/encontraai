import { Router } from 'express';

import adminController from '../controllers/adminController';
import autenticar from '../middlewares/authMiddleware';
import somenteAdmin from '../middlewares/adminMiddleware';

const router = Router();

// Todas as rotas exigem autenticação e autorização administrativa
router.use(autenticar, somenteAdmin);

// Listar todas as denúncias
router.get('/denuncias', adminController.listarDenuncias);

// Atualizar status de uma denúncia
router.patch('/denuncias/:id/status', adminController.atualizarStatus);

// Remover uma publicação
router.patch('/publicacoes/:id/remover', adminController.removerPublicacao);

export default router;