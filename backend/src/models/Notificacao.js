import mongoose from "mongoose";

const { Schema } = mongoose;

// Notificações internas (dentro do site) — cada ação relevante (candidatura recebida,
// contratação, etc.) cria um registro aqui para o usuário destinatário ver na sua área.
const notificacaoSchema = new Schema({
    destinatario: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tipo: { // Tipo da notificação, define o ícone/estilo no front (ex.: "candidatura")
        type: String,
        required: true
    },
    mensagem: {
        type: String,
        required: true
    },
    remetente: { // Usuário que gerou a notificação (ex.: quem se candidatou) — opcional
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    trabalho: { // Trabalho relacionado, quando aplicável — opcional
        type: Schema.Types.ObjectId,
        ref: 'Trabalho',
        default: null
    },
    link: { // Rota do front para onde a notificação leva ao ser clicada (opcional)
        type: String,
        default: ""
    },
    lida: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

notificacaoSchema.index({ destinatario: 1, createdAt: -1 });

export default mongoose.model('Notificacao', notificacaoSchema);
