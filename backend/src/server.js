import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import users from './routes/users.js'
import trabalhos from './routes/trabalhos.js'
import notificacoes from './routes/notificacoes.js'
import mensagens from './routes/mensagens.js'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Variáveis .env
const PORT = process.env.PORT || 3000;
const MONGOURL = process.env.MONGO_URL;

// Configurações

    // CORS (permite o frontend em http://localhost:8080 acessar a API)
        app.use(cors());

    // Express Body Parser
        app.use(express.urlencoded({ extended: true }));
        app.use(express.json());

    // Serve arquivos estáticos (fotos de perfil) da pasta uploads
        app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rotas (você vai conseguir ver o código das rotas nos arquivos na pasta routes)
    app.use('/auth', users);
    app.use('/trabalhos', trabalhos);
    app.use('/notificacoes', notificacoes);
    app.use('/mensagens', mensagens);

// Startando servidor 
    async function startServer() {
        try {
            await mongoose.connect(MONGOURL);

            console.log('Banco de dados conectado');

            app.listen(PORT, () => {
                console.log(`Rodando em http://localhost:${PORT}`);
            });

        } catch (err) {
            console.log('Houve um problema ao ligar o BD', err);
        }
    }


    startServer();
