import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bicando_bicos_secret";

// Middleware que verifica se o usuário está autenticado via token JWT.
// Espera o header: Authorization: Bearer <token>
export function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Não autorizado. Token não fornecido." });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // { id, email }
        next();
    } catch (err) {
        return res.status(401).json({ message: "Não autorizado. Token inválido ou expirado." });
    }
}
