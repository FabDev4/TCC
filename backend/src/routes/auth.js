import express from "express";
import User from '../models/User.js';

const router = express.Router();

// Rota que cadastra o usuário quando ele clicar em cadastrar
router.post('/cadastro', async (req, res) => {
    const errors = [];
    const name = req.body.name;
    const password = req.body.password;
    const email = req.body.email;   
    
    try {
        // Validação de senha e nome (falta a de email)
        if(typeof req.body.name !== 'string' || req.body.name.trim().length === 0) {
            erros.push("Nome inválido");
        }
        if(!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || password.length < 8) {
            errors.push("Senha inválida");
        } 
        // Se caso não tenha algum dos requisitos, então retorna um json com os erros
        if (errors.length >= 1) {
            res.json(errors)
        } else {

            // Se tudo foi preenchido corretamente, cria um novo usuário
            const newUser = {
                name: req.body.name,
                email: req.body.email,
                password: req.body.password
            };
            
            await new User(newUser).save();
            res.status(201).json({message: "Usuário criado com sucesso"});
        }
        // Redireciona o usuário a pagina inicial
        return res.redirect('/');
    } catch (err) {

        // Caso a criação do usuário deu erro, ele vai falar o erro
        console.log("Houve um erro ao criar o usuário", err);
        return res.status(400).json({ message: 'Erro ao criar usuário', error: String(err) });
    }
});

export default router;

