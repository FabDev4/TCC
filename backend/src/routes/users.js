import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "bicando_bicos_secret";

// Valor por hora máximo de um jobTag: 7 dígitos, ex.: 99.999,99
const PRECO_HORA_MAXIMO = 99999.99;

// Configuração do multer para upload de imagens de perfil
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname) || '.jpg';
        cb(null, `avatar-${unique}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // limite de 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ok = allowed.test(path.extname(file.originalname).toLowerCase());
        if (ok) cb(null, true);
        else cb(new Error('Formato de imagem não suportado'));
    }
});

// Rota protegida: retorna os dados do usuário logado (a partir do token)
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).lean();
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }
        const { password, ...safeUser } = user;
        return res.status(200).json(safeUser);
    } catch (err) {
        console.log("Houve um erro ao buscar o usuário logado", err);
        return res.status(400).json({ message: 'Erro ao buscar usuário', error: String(err) });
    }
});

router.get('/users', async (req, res) => {
    try {
        // Retorna apenas usuários que optaram por ficar visíveis na página de trabalhadores
        const users = await User.find({ perfilPublico: true }).sort().lean();
        // Remove o campo senha antes de retornar
        const safeUsers = users.map(({ password, ...rest }) => rest);
        res.status(200).json(safeUsers);
    } catch (err) {
        res.status(400).json({ message: 'Erro ao buscar usuários', error: String(err) });
    }
});

// Rota protegida: retorna todos os usuários (para o dono do perfil)
router.get('/users/all', authMiddleware, async (req, res) => {
    try {
        const users = await User.find().sort().lean();
        const safeUsers = users.map(({ password, ...rest }) => rest);
        res.status(200).json(safeUsers);
    } catch (err) {
        res.status(400).json({ message: 'Erro ao buscar usuários', error: String(err) });
    }
});

// Rota pública: retorna o perfil de um usuário específico (para o dialog "Ver perfil")
router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).lean();
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }
        const { password, ...safeUser } = user;
        res.status(200).json(safeUser);
    } catch (err) {
        res.status(400).json({ message: 'Erro ao buscar usuário', error: String(err) });
    }
});

// Rota que cadastra o usuário quando ele clicar em cadastrar
router.post('/cadastro', async (req, res) => {
    const errors = [];
    const name = req.body.name;
    const password = req.body.password;
    const email = req.body.email;

    try {
        // Validação de nome
        if (typeof name !== 'string' || name.trim().length === 0) {
            errors.push("Nome inválido");
        }

        // Validação de email
        if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("E-mail inválido");
        }

        // Validação de senha
        if (typeof password !== 'string' || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || password.length < 8) {
            errors.push("A senha deve ter pelo menos 8 caracteres, com letra maiúscula, minúscula e número");
        }

        // Se houver erros, retorna a lista
        if (errors.length >= 1) {
            return res.status(400).json({ errors });
        }

        // Verifica se o e-mail já está em uso
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ errors: ["E-mail já cadastrado"] });
        }

// Criptografa a senha antes de salvar
        const hashedPassword = await bcrypt.hash(password, 10);

        // Tipo de perfil (trabalhador ou empresa)
        const tipo = req.body.tipo === 'empresa' ? 'empresa' : 'trabalhador';

        const newUser = {
            name: name.trim(),
            email: email,
            password: hashedPassword,
            tipo,
            row: tipo === 'trabalhador'
        };

        await new User(newUser).save();

        return res.status(201).json({ message: "Usuário criado com sucesso" });
    } catch (err) {
        console.log("Houve um erro ao criar o usuário", err);
        return res.status(400).json({ message: 'Erro ao criar usuário', error: String(err) });
    }
});

// Rota de login (autentica o usuário e gera um token JWT)
// Montada em `/login`, então `POST /login` autentica o usuário.
router.post('/', async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Informe e-mail e senha" });
        }

        // Busca o usuário pelo e-mail
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "E-mail ou senha incorretos" });
        }

        // Compara a senha informada com o hash salvo
        const senhaValida = await bcrypt.compare(password, user.password);
        if (!senhaValida) {
            return res.status(401).json({ message: "E-mail ou senha incorretos" });
        }

        // Gera o token JWT
        const token = jwt.sign(
            { id: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

return res.json({
            message: "Login realizado com sucesso",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar || "",
                tipo: user.tipo || "trabalhador",
                perfilPublico: typeof user.perfilPublico === "boolean" ? user.perfilPublico : true
            }
        });
    } catch (err) {
        console.log("Houve um erro ao fazer login", err);
        return res.status(500).json({ message: 'Erro ao fazer login', error: String(err) });
    }
});

// Rota de upload da foto de perfil (apenas o próprio usuário)
router.post('/upload/:id', authMiddleware, upload.single('avatar'), async (req, res) => {
    const id = req.params.id;

    try {
        // Segurança: apenas o próprio usuário pode enviar a própria foto
        if (req.user.id !== id) {
            return res.status(403).json({ message: 'Você não tem permissão para alterar este usuário' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Nenhuma imagem enviada' });
        }

        // Guarda o caminho da foto atual antes de trocar, para poder apagá-la depois
        const usuarioAntigo = await User.findById(id).select('avatar').lean();

        const avatarPath = `/uploads/${req.file.filename}`;
        const updatedUser = await User.findByIdAndUpdate(id, { avatar: avatarPath }, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        // Remove a foto antiga do disco — sem isso, cada troca de foto deixava um arquivo
        // órfão em backend/uploads/, gastando espaço à toa.
        if (usuarioAntigo?.avatar && usuarioAntigo.avatar.startsWith('/uploads/')) {
            const caminhoAntigo = path.join(__dirname, '../../uploads', path.basename(usuarioAntigo.avatar));
            fs.unlink(caminhoAntigo, (err) => {
                if (err && err.code !== 'ENOENT') console.log('Não foi possível remover a foto antiga', err);
            });
        }

        const { password: hash, ...safeUser } = updatedUser.toObject();
        res.status(200).json({ message: 'Foto de perfil atualizada com sucesso', user: safeUser });
    } catch (err) {
        console.log("Houve um erro ao enviar a foto", err);
        return res.status(400).json({ message: err.message || 'Erro ao enviar foto', error: String(err) });
    }
});

// Cria uma ou mais tags de trabalho (serviço + preço) no perfil do trabalhador
router.post('/createJobTag/:id', authMiddleware, async (req, res) => {
    const id = req.params.id;
    const { jobTags } = req.body;

    try {
        // Segurança: apenas o próprio usuário logado pode editar suas tags
        if (req.user.id !== id) {
            return res.status(403).json({ message: 'Você não tem permissão para editar este usuário' });
        }

        // Aceita tanto um único objeto { tag, price } quanto uma lista deles
        const lista = Array.isArray(jobTags) ? jobTags : [jobTags];

        const errors = [];
        const tagsValidas = lista.map((item) => {
            const tag = typeof item?.tag === 'string' ? item.tag.trim() : '';
            const price = Number(item?.price);

            if (!tag) errors.push('Informe o nome do serviço (tag)');
            if (!Number.isFinite(price) || price < 0) errors.push(`Preço inválido para "${tag || 'serviço'}"`);
            else if (price > PRECO_HORA_MAXIMO) errors.push(`Preço máximo é R$ 99.999,99 para "${tag || 'serviço'}"`);

            return { tag, price };
        });

        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $addToSet: { jobTags: { $each: tagsValidas } } },
            { new: true }
        );
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        const { password, ...safeUser } = updatedUser.toObject();
        return res.status(201).json({ message: 'Tag(s) de trabalho adicionada(s) com sucesso', user: safeUser });
    } catch (err) {
        console.log("Houve um erro ao criar a tag de trabalho", err);
        return res.status(400).json({ message: 'Erro ao criar tag de trabalho', error: String(err) });
    }
});

// Remove uma tag de trabalho (serviço + preço) do perfil do trabalhador
router.delete('/deleteJobTag/:id/:tagId', authMiddleware, async (req, res) => {
    const { id, tagId } = req.params;

    try {
        // Segurança: apenas o próprio usuário logado pode editar suas tags
        if (req.user.id !== id) {
            return res.status(403).json({ message: 'Você não tem permissão para editar este usuário' });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $pull: { jobTags: { _id: tagId } } },
            { new: true }
        );
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        const { password, ...safeUser } = updatedUser.toObject();
        return res.status(200).json({ message: 'Tag de trabalho removida com sucesso', user: safeUser });
    } catch (err) {
        console.log("Houve um erro ao remover a tag de trabalho", err);
        return res.status(400).json({ message: 'Erro ao remover tag de trabalho', error: String(err) });
    }
});

router.delete('/delete/:id', authMiddleware, async (req, res) => {
    const id = req.params.id;
    try {
        await User.findByIdAndDelete(id);
        res.status(200).json({ message: 'Usuário deletado com sucesso' });
    } catch (err) {
        console.log("Houve um erro ao deletar o usuário", err);
        return res.status(400).json({ message: 'Erro ao deletar usuário', error: String(err) });
    }
});

router.put('/update/:id', authMiddleware, async (req, res) => {
    const id = req.params.id;
    const { name, email, password, tipo, perfilPublico, bio, contato, area, localidade, disponibilidade } = req.body;

    try {
        // Segurança: apenas o próprio usuário logado pode editar o próprio perfil
        if (req.user.id !== id) {
            return res.status(403).json({ message: 'Você não tem permissão para editar este usuário' });
        }

        // Se uma nova senha for fornecida, criptografa antes de salvar
let updateData = { name, email };
        if (typeof bio === 'string') {
            updateData.bio = bio;
        }
        if (typeof contato === 'string') {
            updateData.contato = contato;
        }
        if (typeof area === 'string') {
            updateData.area = area;
        }
        if (typeof localidade === 'string') {
            updateData.localidade = localidade;
        }
        if (disponibilidade === 'disponivel' || disponibilidade === 'ocupado') {
            updateData.disponibilidade = disponibilidade;
        }
        if (tipo === 'trabalhador' || tipo === 'empresa') {
            updateData.tipo = tipo;
            updateData.row = tipo === 'trabalhador';
        }
        if (typeof perfilPublico === 'boolean') {
            updateData.perfilPublico = perfilPublico;
        }
        if (password && password.trim().length > 0) {
            // Valida a força da senha
            if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || password.length < 8) {
                return res.status(400).json({ message: "A senha deve ter pelo menos 8 caracteres, com letra maiúscula, minúscula e número" });
            }
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }
        const { password: hash, ...safeUser } = updatedUser.toObject();
        res.status(200).json({ message: 'Usuário atualizado com sucesso', user: safeUser });
    } catch (err) {
        console.log("Houve um erro ao atualizar o usuário", err);
        return res.status(400).json({ message: 'Erro ao atualizar usuário', error: String(err) });
    }
})


export default router;
