import { Router } from 'express';

import denunciaController from '../controllers/denunciaController';
import autenticar from '../middlewares/authMiddleware';

const router = Router();
console.log('>>> ARQUIVO denunciaRoutes.ts FOI CARREGADO <<<');
// Registrar uma denúncia
router.post('/', autenticar, denunciaController.criar);

// Consultar denúncias realizadas pelo usuário
router.get('/minhas', autenticar, denunciaController.minhasDenuncias);

router.get('/teste', (req, res) => {
    console.log('>>> ROTA DE TESTE FOI ACESSADA <<<');

    res.status(200).json({
        mensagem: 'Rota de denúncias funcionando!'
    });
});

export default router;