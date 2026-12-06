import { Request, Response, NextFunction } from 'express';

function somenteAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    // Verificar se existe um usuário autenticado
    if (!req.usuario) {
        res.status(401).json({
            mensagem: 'Usuário não autenticado.'
        });
        return;
    }

    // Verificar se o usuário é administrador
    if (req.usuario.tipo !== 'administrador') {
        res.status(403).json({
            mensagem: 'Acesso permitido somente para administradores.'
        });
        return;
    }

    next();
}

export default somenteAdmin;