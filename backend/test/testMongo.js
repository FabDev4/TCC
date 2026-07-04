import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../.env")
});

console.log(process.env.MONGO_URL);

mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("Conectado!");
        process.exit();
    })
    .catch(err => {
        console.log("Erro:", err);
        process.exit();
    });