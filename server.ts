import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Mock API for Sales Data
  // In a real app, this would come from a DB
  app.get("/api/sales", (req, res) => {
    // Generate some mock correlated sales data
    const days = 30;
    const data = [];
    let baseSales = 1000;
    
    for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (days - i));
        
        // Add some noise and trend
        const noise = (Math.random() - 0.5) * 100;
        const trend = i * 2;
        const sales = Math.max(0, baseSales + trend + noise);
        
        data.push({
            date: date.toISOString().split('T')[0],
            sales: Math.round(sales),
            units: Math.round(sales / 50)
        });
    }
    
    res.json(data);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const startListen = (port: number) => {
    const server = app.listen(port, "0.0.0.0", () => {
      console.log(`\n\x1b[32m🚀 Server successfully running on http://localhost:${port}\x1b[0m\n`);
    });

    server.on('error', (e: any) => {
      if (e.code === 'EADDRINUSE') {
        console.log(`Port ${port} in use, trying ${port + 1}...`);
        startListen(port + 1);
      } else {
        console.error(e);
      }
    });
  };

  startListen(PORT);
}

startServer();
