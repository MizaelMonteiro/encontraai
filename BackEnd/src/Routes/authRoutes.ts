import { Router } from 'express';

import authController from '../controllers/authController';
import autenticar from '../middlewares/authMiddleware';

const router = Router();

router.post('/login', authController.login);

router.get('/verificar', autenticar, (req, res) => {

    return res.json({
        mensagem: 'Usuário autenticado!',
        usuario: req.usuario
    });

});



export default router;