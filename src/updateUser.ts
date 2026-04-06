import bcrypt from "bcrypt";
import { pool } from "./db";

const updateUser = async () => {
  const username = "fernadno";
  const password = "berti";

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    "UPDATE users SET password = $1 WHERE username = $2",
    [hash, username]
  );

  console.log("Password actualizado con hash 🔥");
};

updateUser();
