import { askAI } from "../utils/ai";
import { pool } from "../db";

export const handleMessage = async (userId: string, message: string) => {
  
  if (message.toLowerCase().includes("ventas")) {
    
    const result = await pool.query(
      "SELECT SUM(precio * cantidad) as total FROM ventas WHERE user_id = $1",
      [userId]
    );

    const total = result.rows[0].total || 0;

    const aiResponse = await askAI(
      `Un usuario tiene ventas totales de ${total}. Explicalo de forma clara y amigable.`
    );

    return aiResponse;
  }

  return "No entendí tu mensaje 😅";
};