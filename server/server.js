/**
 * SERVIDOR BACKEND API REST MULTITENANT (server.js)
 * Punto de entrada: inicia la aplicación Express configurada en src/app.js.
 */

import app from './src/app.js';
import { PORT } from './src/config/env.js';

app.listen(PORT, () => {
  console.log(`Servidor API REST Multitenant corriendo en puerto ${PORT}`);
  console.log(`Endpoint de prueba: http://localhost:${PORT}/api/v1/health`);
  console.log(`Menú público: http://localhost:${PORT}/api/v1/public/menus/gourmet-bistro`);
});
