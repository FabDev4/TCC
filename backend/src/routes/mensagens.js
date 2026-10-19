import express from "express";
import mongoose from "mongoose";
import Mensagem from '../models/Mensagem.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Rota protegida: lista as conversas do usuário logado (um item por interlocutor),
// com a última mensagem e quantas estão não lidas — usada para montar a caixa de entrada.
// Precisa vir antes de "/:comUserId" para não ser interpretada como um id de usuário.
router.get('/conversas', authMiddleware, async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const conversas = await Mensagem.aggregate([
            { $match: { $or: [{ remetente: userId }, { destinatario: userId }] } },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: {
                        $cond: [{ $eq: ["$remetente", userId] }, "$destinatario", "$remetente"]
                    },
                    ultimaMensagem: { $first: "$conteudo" },
                    ultimaData: { $first: "$createdAt" },
                    naoLidas: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ["$destinatario", userId] }, { $eq: ["$lida", false] }] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { ultimaData: -1 } }
        ]);

        const comUsuario = await User.populate(conversas, { path: '_id', select: 'name avatar tipo' });

        const resultado = comUsuario
            .filter((c) => c._id) // descarta caso o outro usuário tenha sido removido
            .map((c) => ({
                usuario: c._id,
                ultimaMensagem: c.ultimaMensagem,
                ultimaData: c.ultimaData,
                naoLidas: c.naoLidas
            }));

        res.status(200).json(resultado);
    } catch (err) {
        console.log("Houve um erro ao buscar conversas", err);
        return res.status(400).json({ message: 'Erro ao buscar conversas', error: String(err) });
    }
});

// Rota protegida: histórico de mensagens entre o usuário logado e outro usuário.
// Ao abrir, marca como lidas as mensagens que o outro usuário enviou pra mim.
router.get('/:comUserId', authMiddleware, async (req, res) => {
    const { comUserId } = req.params;
    try {
        const mensagens = await Mensagem.find({
            $or: [
                { remetente: req.user.id, destinatario: comUserId },
                { remetente: comUserId, destinatario: req.user.id }
            ]
        })
            .sort({ createdAt: 1 })
            .lean();

        await Mensagem.updateMany(
            { remetente: comUserId, destinatario: req.user.id, lida: false },
            { lida: true }
        );

        res.status(200).json(mensagens);
    } catch (err) {
        console.log("Houve um erro ao buscar mensagens", err);
        return res.status(400).json({ message: 'Erro ao buscar mensagens', error: String(err) });
    }
});

// Rota protegida: envia uma mensagem para outro usuário.
router.post('/:destinatarioId', authMiddleware, async (req, res) => {
    const { destinatarioId } = req.params;
    const { conteudo } = req.body;
    try {
        if (!conteudo || !conteudo.trim()) {
            return res.status(400).json({ message: 'Escreva uma mensagem antes de enviar' });
        }
        if (destinatarioId === req.user.id) {
            return res.status(400).json({ message: 'Você não pode enviar mensagem para si mesmo' });
        }

        const destinatario = await User.findById(destinatarioId).select('_id').lean();
        if (!destinatario) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        const mensagem = await Mensagem.create({
            remetente: req.user.id,
            destinatario: destinatarioId,
            conteudo: conteudo.trim()
        });

        res.status(201).json(mensagem);
    } catch (err) {
        console.log("Houve um erro ao enviar mensagem", err);
        return res.status(400).json({ message: 'Erro ao enviar mensagem', error: String(err) });
    }
});

export default router;
