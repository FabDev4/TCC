import express from "express";
import User from '../models/User.js';

const router = express.Router();

// Cadastra o usuário quando ele clicar em cadastrar
router.post('/cadastro', async (req, res) => {
    try {
        const newUser = {
            name: req.body.name,
            email: req.body.email,
            password: req.body.password
        };
        
        await new User(newUser).save();
        console.log("Usuário criado com sucesso");
        return res.redirect('/');
    } catch (err) {
        console.log("Houve um erro ao criar o usuário", err);
        return res.status(400).json({ message: 'Erro ao criar usuário', error: String(err) });
    }
});

export default router;

