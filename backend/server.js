import express from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import auth from './src/routes/auth.js'

const app = express();
const { Schema } = mongoose;
const __dirname = import.meta.dirname;

// Variáveis .env
    const PORT = process.env.PORT || 3000;
    const MONGOURL = process.env.MONGO_URL;

// Configurações

    // Express Body Parser
        app.use(express.urlencoded({ extended: true }));
        app.use(express.json());

    // Mongoose
        main().then(() => {
            console.log("Banco de dados conectado")
        }).catch((err) =>{
            console.log("Houve um problema ao ligar o BD")
        });

        async function main() {
            await mongoose.connect(MONGOURL);
        }

// Rotas
    app.use('/login', auth)

app.listen(PORT, () => {
    console.log(`Rodando em http://localhost:${PORT}`);
})


