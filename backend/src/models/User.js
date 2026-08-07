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
    jobTags: {
        type: [String],
        price: {
            type: Number,
            required: true
        },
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
