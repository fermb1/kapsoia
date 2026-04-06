import { pool } from "../db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const login = async (username: string, password: string) => {
  console.log('Intentando login con username:', username);
  
  const result = await pool.query(
    "SELECT * FROM users WHERE username = $1",
    [username]
  );

  console.log('Resultado de la query:', result.rows);
  const user = result.rows[0];

  if (!user) {
    console.log('Usuario no encontrado');
    return null;
  }

  console.log('Usuario encontrado, verificando password...');
  const valid = await bcrypt.compare(password, user.password);
  console.log('Password válido:', valid);

  if (!valid) {
    console.log('Password incorrecto');
    return null;
  }

  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" }
  );

  console.log('Token generado exitosamente');
  return token;
};