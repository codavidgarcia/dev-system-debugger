# Troubleshooting Guide

Rutas rápidas para resolver los problemas más comunes.

## Módulos o dependencias faltantes
```bash
rm -rf node_modules package-lock.json
npm install
```

## Puertos 3000 o 3001 en uso
```bash
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

## Feedback no se guarda
- Verifica permisos de escritura sobre `feedback.json` en la raíz del repo.
- Si está corrupto, elimínalo y reinicia la app; se recrea automáticamente.

## El contexto no carga en la UI
```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/context
```
- Si falla, revisa los logs de `npm run dev:server` y reinicia.

## Problemas con el CLI
- Usa `npx devcontext` para asegurar la versión local.
- Agrega `--no-color` si tu terminal no soporta colores.

Si el problema persiste, comparte los logs del servidor y el resultado de los comandos anteriores.

# Ver estructura de tabla
.schema feedback

# Ver todos los registros
SELECT * FROM feedback;

# Salir
.quit
```

### Verificar API endpoints
```bash
# Health check
curl http://localhost:3001/api/health

# Get context
curl http://localhost:3001/api/context

# Get all feedback
curl http://localhost:3001/api/feedback
```

### Browser DevTools
- Abrir DevTools (F12)
- Tab "Network" para ver requests
- Tab "Console" para ver errores de JavaScript

---

## 📞 Necesitas más ayuda?

Si ninguna de estas soluciones funciona:

1. **Revisa los logs** del servidor y browser console
2. **Verifica versiones**:
   ```bash
   node --version  # Debería ser v18+
   npm --version   # Debería ser v9+
   ```
3. **Reinstala desde cero**:
   ```bash
   rm -rf node_modules package-lock.json feedback.db
   npm install
   npm run dev
   ```
4. **Reporta el issue** usando la misma herramienta (meta! 🤯)

---

## ✅ Checklist de Verificación

Antes de reportar un bug, verifica:

- [ ] Node.js v18+ instalado
- [ ] npm install ejecutado sin errores
- [ ] Puertos 3000 y 3001 disponibles
- [ ] Backend corriendo en http://localhost:3001
- [ ] Frontend corriendo en http://localhost:3000
- [ ] No hay errores en la consola del servidor
- [ ] No hay errores en DevTools del browser
- [ ] feedback.db existe en el directorio raíz
