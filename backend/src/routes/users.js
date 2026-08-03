import express from "express";
import User from '../models/User.js';

const router = express.Router();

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
    } catch (err) {

        // Caso a criação do usuário deu erro, ele vai falar o erro
        console.log("Houve um erro ao criar o usuário", err);
        return res.status(400).json({ message: 'Erro ao criar usuário', error: String(err) });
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

