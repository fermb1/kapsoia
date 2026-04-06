import bcrypt from "bcrypt";
import { pool } from "./db";

const createUser = async () => {
  const username = "fernando";
  const password = "1234";

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO users (username, password) VALUES ($1, $2)",
    [username, hash]
  );

  console.log("Usuario creado 🔥");
};

createUser();