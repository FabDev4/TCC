import mongoose from "mongoose";

const { Schema } = mongoose

// Definindo schema de usuários
const userSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: ""
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    row: { // Cargo (trabalhador ou cliente)
        type: Boolean,
        default: false // trabalhadores são true, clientes são false
    },
    tipo: { // Tipo de perfil escolhido no cadastro
        type: String,
        enum: ['trabalhador', 'empresa'],
        default: 'trabalhador'
    },
    perfilPublico: { // Se o perfil aparece na página de trabalhadores
        type: Boolean,
        default: true
    },
    avaliation: {
        type: Number,
        default: 0
    },
    bio: { // Descrição do perfil
        type: String,
        default: ""
    },
    contato: { // Forma de contato preferida (telefone/WhatsApp ou e-mail)
        type: String,
        default: ""
    },
    area: { // Área de atuação do trabalhador (mesmas categorias usadas em Trabalho.categoria)
        type: String,
        default: ""
    },
    localidade: { // Cidade/UF onde o usuário está
        type: String,
        default: ""
    },
    disponibilidade: { // Só é relevante para trabalhador: se está aceitando novos bicos agora
        type: String,
        enum: ['disponivel', 'ocupado'],
        default: 'disponivel'
    },
    jobTags: { // Serviços que o trabalhador oferece, cada um com um preço
        type: [{
            tag: {
                type: String,
                required: true,
                trim: true
            },
            price: { // Valor cobrado por hora de trabalho nesse serviço (não é um valor fechado)
                type: Number,
                required: true
            }
        }],
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
},

{
    timestamps: true
})

export default mongoose.model('User', userSchema);
