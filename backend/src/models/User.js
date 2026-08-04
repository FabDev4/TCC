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
    isAdmin: {
        type: Boolean,
        default: false
    },
    row: { // Cargo (trabalhador ou cliente)
        type: Boolean,
        default: false // trabalhadores são true, clientes são false
    },
    avaliation: {
        type: Number,
        default: 0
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
