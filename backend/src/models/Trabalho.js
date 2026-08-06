import mongoose from "mongoose";

const { Schema } = mongoose;

// Definindo schema de trabalhos (bicos)
const trabalhoSchema = new Schema({
    titulo: {
        type: String,
        required: true,
        trim: true
    },
    descricao: {
        type: String,
        required: true,
        trim: true
    },
    requisitos: {
        type: String,
        default: ""
    },
    categoria: {
        type: String,
        default: "Outros"
    },
    local: {
        type: String,
        default: ""
    },
    valor: {
        type: String,
        default: ""
    },
    urgente: {
        type: Boolean,
        default: false
    },
    dataHora: {
        type: String,
        default: ""
    },
    // Quem publicou o trabalho
    publicante: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Ids dos trabalhadores que se candidataram
    candidatos: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['aberto', 'fechado'],
        default: 'aberto'
    }
}, {
    timestamps: true
});

export default mongoose.model('Trabalho', trabalhoSchema);
