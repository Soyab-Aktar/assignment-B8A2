import { pool } from "../../config/db";
import { env } from "../../config/env";
import { AppError } from "../../utils/appError";
import { LoginInput, SignupInput } from "./auth.schema";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';

const SALT_ROUNDS = 10;

const signup = async (payload: SignupInput) => {
  const existUser = await pool.query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1)`, [payload.email]);
  if (existUser.rows.length > 0) {
    throw new AppError(409, 'Email already registered');
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [payload.name, payload.email, hashedPassword, payload.role]
  );

  return result.rows[0];
}

const login = async (payload: LoginInput) => {
  const result = await pool.query(
    'SELECT id, name, email, password, role FROM users WHERE LOWER(email) = LOWER($1)',
    [payload.email],
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(payload.password, user.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export const authService = {
  signup, login
}