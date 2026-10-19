import mongoose from "mongoose";

const { Schema } = mongoose;

// Mensagens diretas entre dois usuários (chat MVP, sem WebSocket — o front descobre
// mensagens novas via polling, igual às notificações).
const mensagemSchema = new Schema({
    remetente: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    destinatario: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    conteudo: {
        type: String,
        required: true,
        trim: true
    },
    lida: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Acelera a busca do histórico entre dois usuários específicos.
mensagemSchema.index({ remetente: 1, destinatario: 1, createdAt: 1 });

export default mongoose.model('Mensagem', mensagemSchema);
