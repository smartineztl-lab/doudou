// services.js
const PocketBase = require('pocketbase/cjs');
const pb = new PocketBase('https://doudou.com.ar/hcgi/platform');

// Se encarga de autenticar solo si hace falta (primera vez o token vencido/inválido)
async function asegurarAutenticacion() {
  // Si ya tenemos un token válido guardado, no volvemos a loguearnos
  if (pb.authStore.isValid) {
    return;
  }

  const email = process.env.DOUDOU_ADMIN_EMAIL;
  const password = process.env.DOUDOU_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Faltan configurar las variables DOUDOU_ADMIN_EMAIL o DOUDOU_ADMIN_PASSWORD en el archivo .env');
  }

  console.log('🔑 Autenticando contra PocketBase...');
  await pb.collection('users').authWithPassword(email, password);
}

async function obtenerPedidosPorEstado(estado) {
  try {
    // Nos autenticamos solo si es necesario (no en cada request)
    await asegurarAutenticacion();

    // Filtro seguro: pb.filter() escapa el valor de "estado" automáticamente,
    // evitando que el usuario pueda inyectar sintaxis propia del filtro.
    const filtro = pb.filter('status ~ {:estado}', { estado });

    const registros = await pb.collection('orders').getFullList({
      sort: '-created',
      filter: filtro
    });

    return registros;
  } catch (error) {
    // Si el error es de autenticación (token vencido, credenciales inválidas,
    // etc.), limpiamos el authStore para forzar un nuevo login en el próximo intento.
    if (error?.status === 401 || error?.status === 403) {
      pb.authStore.clear();
    }

    console.error(`❌ Error al leer los pedidos con estado '${estado}':`, error.message);
    throw error; // Lanzamos el error para que el endpoint (index.js) pueda manejarlo
  }
}

module.exports = {
  obtenerPedidosPorEstado
};