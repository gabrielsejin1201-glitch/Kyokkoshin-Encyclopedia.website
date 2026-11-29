/* AURION · Configuración pública de Supabase
   Solo contiene la URL del proyecto y la clave pública publishable.
   Cárguese ANTES de supabase-bridge.js.
*/
(() => {
  'use strict';

  const CONFIG_KEY = 'kyok-supabase-config-v1';
  const PUBLIC_CONFIG = {
    url: 'https://gncvahpobmeksmrefcpt.supabase.co',
    anonKey: 'sb_publishable_q0MGmyULUo2pxrF4w5Txfw_DUmId0Mj'
  };

  try {
    const current = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
    // Conserva una configuración local válida del propietario.
    if (current.url && current.anonKey) return;
    localStorage.setItem(CONFIG_KEY, JSON.stringify(PUBLIC_CONFIG));
  } catch (error) {
    console.error('AURION: no se pudo guardar la configuración pública de Supabase.', error);
  }
})();
