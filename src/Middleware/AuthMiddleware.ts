import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client('TU_CLIENT_ID_DE_GOOGLE');
const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta';

interface AuthenticatedRequest extends Request {
  user?: { email: string };
}

// Función para verificar el token de Google
const verifyGoogleToken = async (token: string) => {
  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: 'TU_CLIENT_ID_DE_GOOGLE',
  });
  return ticket.getPayload();
};

// Registro de usuario mediante Google Auth y JWT
const googleRegisterOrLogin = async (req: Request, res: Response): Promise<void> => {
  const { idToken } = req.body;

  if (!idToken) {
    res.status(400).json({ message: 'No se ha enviado el token de Google' });
    return;
  }

  try {
    const googleUser = await verifyGoogleToken(idToken);

    if (!googleUser || !googleUser.email) {
      res.status(400).json({ message: 'Token de Google inválido o incompleto' });
      return;
    }

    const email = googleUser.email;
    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ message: 'Usuario autenticado con Google', token });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Error al autenticar con Google' });
  }
};

// Middleware de autenticación JWT mejorado
const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token de acceso requerido' });
    return;
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    req.user = verified;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      res.status(401).json({ message: 'Token expirado' });
      return;
    } else if (err instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: 'Token inválido' });
      return;
    } else {
      res.status(500).json({ message: 'Error al verificar token' });
      return;
    }
  }
};

// Middleware opcional para rutas que pueden funcionar con o sin autenticación
const optionalAuthMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(); // Continue without user data
    return;
  }

  const token = authHeader.substring(7);

  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    req.user = verified;
  } catch (err) {
    // Ignore token errors for optional auth
  }
  
  next();
};

export { googleRegisterOrLogin, authMiddleware, optionalAuthMiddleware };