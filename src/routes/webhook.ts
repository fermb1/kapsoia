import { Router } from "express";
import { login } from "../services/auth.service";
import { pool } from "../db";

const router = Router();

// 🧠 memoria simple (después Redis)
const sessions: any = {};
const states: any = {};

const getMenu = () => {
  return `
🤖 *Panel principal*

1️⃣ Ver ventas
2️⃣ Ver compras
3️⃣ Descargar Excel
4️⃣ Salir

Escribí el número 👇
`;
};

const handleMenu = (userId: string, message: string) => {
  if (message === "1") {
    states[userId] = "VENTAS";
    return "📊 ¿Qué querés ver?\n\n1. Total\n2. Este mes\n3. Volver";
  }

  if (message === "2") {
    states[userId] = "COMPRAS";
    return "🛒 Compras:\n\n1. Total\n2. Volver";
  }

  if (message === "3") {
    return "📄 Generando Excel... (próximamente 😏)";
  }

  if (message === "4") {
    delete sessions[userId];
    delete states[userId];
    return "👋 Sesión cerrada";
  }

  return "❓ Opción inválida\n\n" + getMenu();
};

const handleVentas = async (userId: string, message: string) => {
  if (message === "1") {
    try {
      const result = await pool.query(
        "SELECT SUM(precio * cantidad) as total FROM ventas WHERE user_id = $1",
        [userId]
      );
      const total = result.rows[0].total || 0;
      return `💰 Tus ventas totales son: $${total}`;
    } catch (error) {
      console.error("Error consultando ventas:", error);
      return "❌ Error al consultar ventas";
    }
  }

  if (message === "3") {
    states[userId] = "MENU";
    return getMenu();
  }

  return "❓ Opción inválida";
};

const handleCompras = async (userId: string, message: string) => {
  if (message === "1") {
    try {
      const result = await pool.query(
        "SELECT SUM(precio * cantidad) as total FROM compras WHERE user_id = $1",
        [userId]
      );
      const total = result.rows[0].total || 0;
      return `🛒 Tus compras totales son: $${total}`;
    } catch (error) {
      console.error("Error consultando compras:", error);
      return "❌ Error al consultar compras";
    }
  }

  if (message === "2") {
    states[userId] = "MENU";
    return getMenu();
  }

  return "❓ Opción inválida";
};

router.post("/", async (req, res) => {
  const data = req.body;
  console.log("📥 Webhook recibido:", data);

  let reply = '';

  const userId = data.phone_number;
  const message = data.message?.toLowerCase().trim();

  // Validar que tengamos los datos necesarios
  if (!userId || !message) {
    reply = "❌ No se pudo identificar el usuario o el mensaje";
    return res.json({ reply });
  }

  try {
    // 🔐 LOGIN - Si no tiene sesión, intentar login
    if (!sessions[userId]) {
      const [username, password] = message.split(" ");
      console.log("🔑 Intentando login con:", username);
      
      const token = await login(username, password);
      
      if (!token) {
        reply = "❌ Usuario o contraseña incorrectos\n\nFormato: usuario contraseña";
        return res.json({ reply });
      }

      sessions[userId] = token;
      states[userId] = "MENU";
      console.log("✅ Login exitoso para:", username);
      reply = getMenu();
      return res.json({ reply });
    }

    // 🧠 ATAJOS INTELIGENTES
    if (message.includes("venta")) {
      states[userId] = "VENTAS";
      reply = "📊 ¿Qué querés ver?\n\n1. Total\n2. Este mes\n3. Volver";
      return res.json({ reply });
    }

    if (message.includes("compra")) {
      states[userId] = "COMPRAS";
      reply = "🛒 Compras:\n\n1. Total\n2. Volver";
      return res.json({ reply });
    }

    if (message.includes("menu")) {
      states[userId] = "MENU";
      reply = getMenu();
      return res.json({ reply });
    }

    // 🎯 ESTADO ACTUAL
    const state = states[userId];

    if (state === "MENU") {
      reply = handleMenu(userId, message);
    } else if (state === "VENTAS") {
      reply = await handleVentas(userId, message);
    } else if (state === "COMPRAS") {
      reply = await handleCompras(userId, message);
    } else {
      reply = "Algo salió raro 😅";
    }

  } catch (error) {
    console.error("❌ ERROR:", error);
    reply = "⚠️ Error interno del servidor";
  }

  console.log("📤 Respuesta enviada:", { reply });
  return res.json({ reply });
});

export default router;