# fitness.thakestudio.es

Portfolio estático de Thake Studio. Ejecuta `python3 -m http.server 8000 -d generica` y abre http://localhost:8000.

Inicio, proyectos, reels y servicios tienen HTML independiente. Los estilos comunes están en css/site.css y las interacciones en js/site.js. Edita js/config.js para cambiar Vimeo y WhatsApp. Las muestras MP4 locales funcionan fuera del dominio de producción. Vimeo puede requerir autorización del dominio.

Ejecuta `python3 tests/check.py` con ffprobe instalado. Publica el contenido de generica sin compilación.
