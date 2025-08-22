import { Request, Response } from 'express';
import { sql, getDatabasePool } from '../db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta';

const register = async (req: Request, res: Response): Promise<void> => {
  console.log('LLEGÓ UNA SOLICITUD AL REGISTRO');
  console.log('Body recibido:', req.body);

  const { NyA = null, direc = null, telefono = null, email, phone, password } = req.body;
  
  // Use phone as email if phone is provided instead of email
  const userIdentifier = email || phone;

  if (!userIdentifier || !password) {
    res.status(400).json({ message: 'Email/teléfono y contraseña son requeridos' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const existingUser = await pool.request()
      .input('email', sql.VarChar, userIdentifier)
      .query('SELECT * FROM Users WHERE email = @email');

    if (existingUser.recordset.length > 0) {
      res.status(409).json({ message: 'El email/teléfono ya está registrado' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.request()
      .input('NyA', sql.VarChar, NyA)
      .input('direc', sql.VarChar, direc)
      .input('telefono', sql.VarChar, telefono || phone)
      .input('email', sql.VarChar, userIdentifier)
      .input('password', sql.VarChar, hashedPassword)
      .query(`
        INSERT INTO Users (NyA, direc, telefono, email, password_hash)
        VALUES (@NyA, @direc, @telefono, @email, @password)
      `);
    
    const token = jwt.sign({ email: userIdentifier }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ message: 'Usuario registrado', token });
  } catch (err: any) {
    console.error('Error en registro:', err);
    res.status(500).json({ error: err.message });
  }
};

const login = async (req: Request, res: Response): Promise<void> => {
  const { email, phone, password } = req.body;
  
  // Use phone as email if phone is provided instead of email
  const userIdentifier = email || phone;

  if (!userIdentifier || !password) {
    res.status(400).json({ message: 'Email/teléfono y contraseña son requeridos' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const result = await pool.request()
      .input('email', sql.VarChar, userIdentifier)
      .query('SELECT * FROM Users WHERE email = @email');

    if (result.recordset.length === 0) {
      res.status(400).json({ message: 'Usuario no encontrado' });
      return;
    }

    const user = result.recordset[0];

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      res.status(400).json({ message: 'Contraseña incorrecta' });
      return;
    }

    const token = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token });
  } catch (err: any) {
    console.error('Error en login:', err);
    res.status(500).json({ error: err.message });
  }
};

export default { register, login };
