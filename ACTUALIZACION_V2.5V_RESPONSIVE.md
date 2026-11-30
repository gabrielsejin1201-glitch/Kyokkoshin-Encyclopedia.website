AURION V2.5V — ACTUALIZACIÓN DE DISEÑO RESPONSIVE

Contenido del parche:
- aurion-responsive-fix.css: hoja adicional para evitar que tarjetas, columnas, imágenes, tablas y paneles desborden el área disponible. Ajusta cuadrículas y márgenes según el ancho de pantalla.
- index.html: añade la hoja correctiva después de todos los estilos existentes.
- sw.js: incorpora la hoja a la caché y cambia la versión de caché para forzar su actualización.

INSTALACIÓN
1. Descomprime este ZIP en la raíz del repositorio GitHub, donde está el index.html principal.
2. Reemplaza index.html y sw.js cuando GitHub lo solicite.
3. Conserva y agrega aurion-responsive-fix.css en esa misma raíz. No borres ningún otro archivo.
4. Haz Commit changes en la rama main.
5. Cuando GitHub Pages termine, abre la web y pulsa Ctrl + F5.

No requiere SQL ni cambios en Supabase. No reemplaza app.js, data.js ni los archivos de contenido.
