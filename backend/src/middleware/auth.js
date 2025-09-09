import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export default function authMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    if(!authHeader){
        return res.status(401).json({message: "Authorization header missing"});
    }
    const token = authHeader.split(" ")[1];
    if(!token){
        return res.status(401).json({message: "Token missing"});
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // ex {id mail}
        next();
    } catch (err){
        return res.status(403).json({error: "Invalid Token"});
    }
}
