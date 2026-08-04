import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from '../models/User.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "bicando_bicos_secret";

router.get('/users', async (req, res) => {
    User.find().sort().lean().then((users) => {
        res.status(200).json(users)
    }).catch((err) => {
        res.status(400).json({ message: 'Erro ao buscar usuários', error: String(err) });
    })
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

        const newUser = {
            name: name.trim(),
            email: email,
            password: hashedPassword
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
                email: user.email
            }
        });
    } catch (err) {
        console.log("Houve um erro ao fazer login", err);
        return res.status(500).json({ message: 'Erro ao fazer login', error: String(err) });
    }
});

router.delete('delete/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await User.findByIdAndDelete(id);
        res.status(200).json({ message: 'Usuário deletado com sucesso' });
    } catch (err) {
        console.log("Houve um erro ao deletar o usuário", err);
        return res.status(400).json({ message: 'Erro ao deletar usuário', error: String(err) });
    }
});

router.put('/update/:id', async (req, res) => {
    const id = req.params.id;
    const { name, email, password } = req.body;

    try {
        const updatedUser = await User.findByIdAndUpdate(id, { name, email, password }, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }
        res.status(200).json({ message: 'Usuário atualizado com sucesso', user: updatedUser });
    } catch (err) {
        console.log("Houve um erro ao atualizar o usuário", err);
        return res.status(400).json({ message: 'Erro ao atualizar usuário', error: String(err) });
    }
})

export default router;
