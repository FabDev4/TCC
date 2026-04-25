import express from 'express';
import mongoose from 'mongoose';

const app = express();
const { Schema } = mongoose;


// Conectando no mongo
main().catch((err) => console.log(err));

async function main() {
  await mongoose.connect('mongodb://localhost/bicando');
}

// Definindo schema de usuários
const UserSchema = new Schema({
    name: {
        type: String,
        require: true
    },
    email: {
        type: String,
        require: true
    },
    password: {
        type: String,
        require: true
    },
    telefone: {
        type: Number,
        require: true
    }
})


const users = mongoose.model('users', UserSchema)

new users({
    name: "Kalpas",
    email: "kalpas@email.com",
    password: "kalpassigma",
    telefone: 12666666666
})