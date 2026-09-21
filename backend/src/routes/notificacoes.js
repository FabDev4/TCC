import express from "express";
import Notificacao from '../models/Notificacao.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Rota protegida: lista as notificações do usuário logado (mais recentes primeiro)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const notificacoes = await Notificacao.find({ destinatario: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
        res.status(200).json(notificacoes);
    } catch (err) {
        console.log("Houve um erro ao buscar notificações", err);
        return res.status(400).json({ message: 'Erro ao buscar notificações', error: String(err) });
    }
});

// Rota protegida: marca todas as notificações do usuário logado como lidas
router.put('/lidas', authMiddleware, async (req, res) => {
    try {
        await Notificacao.updateMany({ destinatario: req.user.id, lida: false }, { lida: true });
        res.status(200).json({ message: 'Notificações marcadas como lidas' });
    } catch (err) {
        console.log("Houve um erro ao marcar notificações como lidas", err);
        return res.status(400).json({ message: 'Erro ao marcar notificações como lidas', error: String(err) });
    }
});

// Rota protegida: marca uma notificação específica como lida (só o dono)
router.put('/:id/lida', authMiddleware, async (req, res) => {
    try {
        const notificacao = await Notificacao.findById(req.params.id);
        if (!notificacao) {
            return res.status(404).json({ message: 'Notificação não encontrada' });
        }
        if (notificacao.destinatario.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Você não tem permissão para editar esta notificação' });
        }
        notificacao.lida = true;
        await notificacao.save();
        res.status(200).json({ message: 'Notificação marcada como lida' });
    } catch (err) {
        console.log("Houve um erro ao marcar notificação como lida", err);
        return res.status(400).json({ message: 'Erro ao marcar notificação como lida', error: String(err) });
    }
});

export default router;
