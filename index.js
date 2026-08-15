// index.js
require('dotenv').config();
const express = require('express');
const { obtenerPedidosPorEstado } = require('./services');

const app = express();
const PORT = process.env.PORT || 3000;

// Endpoint para filtrar pedidos por estado
// Ejemplo de uso: GET http://localhost:3000/api/pedidos/completado
app.get('/api/pedidos/:status', async (req, res) => {
  try {
    // Extraemos el parámetro de la URL
    //const estadoSolicitado = req.params.status;

    const estadoSolicitado = decodeURIComponent(req.params.status);
    
    //console.log(`Buscando pedidos con estado: ${estadoSolicitado}...`);
    console.log(`Buscando pedidos con estado: '${estadoSolicitado}'...`)
    // Llamamos al servicio
    const pedidos = await obtenerPedidosPorEstado(estadoSolicitado);

    // Devolvemos la respuesta en formato JSON
    res.json({
      success: true,
      cantidad: pedidos.length,
      estado: estadoSolicitado,
      data: pedidos
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Ocurrió un error al obtener los pedidos',
      error: error.message
    });
  }
});

// Iniciamos el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor funcionando en el puerto ${PORT}`);
  console.log(`👉 Prueba el endpoint en: http://localhost:${PORT}/api/pedidos/tu_estado`);
});