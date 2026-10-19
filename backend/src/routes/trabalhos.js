import express from "express";
import Trabalho from '../models/Trabalho.js';
import User from '../models/User.js';
import Notificacao from '../models/Notificacao.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Rota protegida: cria um novo trabalho (apenas empresa/cliente logado)
router.post('/', authMiddleware, async (req, res) => {
    const { titulo, descricao, requisitos, categoria, local, valor, urgente, dataHora } = req.body;

    try {
        if (!titulo || !titulo.trim()) {
            return res.status(400).json({ message: 'Informe um título para o trabalho' });
        }
        if (!descricao || !descricao.trim()) {
            return res.status(400).json({ message: 'Informe uma descrição para o trabalho' });
        }

        const novoTrabalho = new Trabalho({
            titulo: titulo.trim(),
            descricao: descricao.trim(),
            requisitos: requisitos || "",
            categoria: categoria || "Outros",
            local: local || "",
            valor: valor || "",
            urgente: typeof urgente === 'boolean' ? urgente : false,
            dataHora: dataHora || "",
            publicante: req.user.id
        });

        const salvo = await novoTrabalho.save();
        return res.status(201).json({ message: 'Trabalho criado com sucesso', trabalho: salvo });
    } catch (err) {
        console.log("Houve um erro ao criar o trabalho", err);
        return res.status(400).json({ message: 'Erro ao criar trabalho', error: String(err) });
    }
});

// Rota pública: lista todos os trabalhos abertos (com dados do publicante)
router.get('/', async (req, res) => {
    try {
        const trabalhos = await Trabalho.find({ status: 'aberto' })
            .sort({ createdAt: -1 })
            .populate('publicante', 'name avatar bio contato tipo')
            .populate('candidatos', '_id')
            .lean();
        res.status(200).json(trabalhos);
    } catch (err) {
        console.log("Houve um erro ao buscar trabalhos", err);
        return res.status(400).json({ message: 'Erro ao buscar trabalhos', error: String(err) });
    }
});

// Rota protegida: lista os trabalhos publicados pelo usuário logado (histórico)
router.get('/meus', authMiddleware, async (req, res) => {
    try {
        const trabalhos = await Trabalho.find({ publicante: req.user.id })
            .sort({ createdAt: -1 })
            .populate('candidatos', 'name avatar bio contato')
            .populate('contratado', 'name avatar')
            .lean();
        res.status(200).json(trabalhos);
    } catch (err) {
        console.log("Houve um erro ao buscar os trabalhos do usuário", err);
        return res.status(400).json({ message: 'Erro ao buscar trabalhos', error: String(err) });
    }
});

// Rota protegida: lista os trabalhos aos quais o usuário logado se candidatou
router.get('/candidaturas', authMiddleware, async (req, res) => {
    try {
        const trabalhos = await Trabalho.find({ candidatos: req.user.id })
            .sort({ createdAt: -1 })
            .populate('publicante', 'name avatar contato tipo')
            .populate('contratado', 'name avatar')
            .lean();
        res.status(200).json(trabalhos);
    } catch (err) {
        console.log("Houve um erro ao buscar as candidaturas", err);
        return res.status(400).json({ message: 'Erro ao buscar candidaturas', error: String(err) });
    }
});

// Rota protegida: deleta um trabalho (apenas o dono)
router.delete('/:id', authMiddleware, async (req, res) => {
    const id = req.params.id;
    try {
        const trabalho = await Trabalho.findById(id);
        if (!trabalho) {
            return res.status(404).json({ message: 'Trabalho não encontrado' });
        }
        // Segurança: apenas quem criou pode deletar
        if (trabalho.publicante.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Você não tem permissão para deletar este trabalho' });
        }
        await Trabalho.findByIdAndDelete(id);
        res.status(200).json({ message: 'Trabalho deletado com sucesso' });
    } catch (err) {
        console.log("Houve um erro ao deletar o trabalho", err);
        return res.status(400).json({ message: 'Erro ao deletar trabalho', error: String(err) });
    }
});

// Rota protegida: trabalhador se candidata a um trabalho
router.post('/:id/candidatar', authMiddleware, async (req, res) => {
    const id = req.params.id;
    try {
        const trabalho = await Trabalho.findById(id);
        if (!trabalho) {
            return res.status(404).json({ message: 'Trabalho não encontrado' });
        }
        if (trabalho.publicante.toString() === req.user.id) {
            return res.status(400).json({ message: 'Você não pode se candidatar ao seu próprio trabalho' });
        }
        if (trabalho.candidatos.some(c => c.toString() === req.user.id)) {
            return res.status(400).json({ message: 'Você já se candidatou a este trabalho' });
        }

        trabalho.candidatos.push(req.user.id);
        await trabalho.save();

        // Notifica quem publicou o trabalho sobre a nova candidatura
        const candidato = await User.findById(req.user.id).select('name').lean();
        await Notificacao.create({
            destinatario: trabalho.publicante,
            tipo: 'candidatura',
            mensagem: `${candidato?.name || 'Um trabalhador'} se candidatou para "${trabalho.titulo}"`,
            link: '/user',
            remetente: req.user.id,
            trabalho: trabalho._id
        });

        res.status(200).json({ message: 'Inscrição realizada com sucesso!' });
    } catch (err) {
        console.log("Houve um erro ao se candidatar", err);
        return res.status(400).json({ message: 'Erro ao se candidatar', error: String(err) });
    }
});

// Rota protegida: empresa contrata um dos candidatos do trabalho (fecha a vaga)
router.post('/:id/contratar/:candidatoId', authMiddleware, async (req, res) => {
    const { id, candidatoId } = req.params;
    try {
        const trabalho = await Trabalho.findById(id);
        if (!trabalho) {
            return res.status(404).json({ message: 'Trabalho não encontrado' });
        }
        // Segurança: só quem publicou o trabalho pode contratar
        if (trabalho.publicante.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Você não tem permissão para contratar por este trabalho' });
        }
        if (trabalho.status === 'fechado') {
            return res.status(400).json({ message: 'Este trabalho já está fechado' });
        }
        if (!trabalho.candidatos.some(c => c.toString() === candidatoId)) {
            return res.status(400).json({ message: 'Esse usuário não é candidato deste trabalho' });
        }

        trabalho.contratado = candidatoId;
        trabalho.status = 'fechado';
        await trabalho.save();

        // Notifica o candidato escolhido
        const empresa = await User.findById(req.user.id).select('name').lean();
        await Notificacao.create({
            destinatario: candidatoId,
            tipo: 'contratado',
            mensagem: `${empresa?.name || 'Uma empresa'} te contratou para "${trabalho.titulo}"!`,
            link: '/user'
        });

        const atualizado = await Trabalho.findById(id)
            .populate('candidatos', 'name avatar bio contato')
            .populate('contratado', 'name avatar')
            .lean();
        res.status(200).json({ message: 'Candidato contratado com sucesso!', trabalho: atualizado });
    } catch (err) {
        console.log("Houve um erro ao contratar o candidato", err);
        return res.status(400).json({ message: 'Erro ao contratar candidato', error: String(err) });
    }
});

export default router;
