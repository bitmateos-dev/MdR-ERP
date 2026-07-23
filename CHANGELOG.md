
## 4.0.1-stable-rc25-qa003 — TPV UI desacoplada

- Eliminadas las referencias directas a `CRM_DATA` desde `tpv.js`.
- `tpv.js` delega cálculos, cuentas abiertas y mesas en `TPVService`.
- Añadida API de soporte: `ensureCollections`, `getOpenAccountCount` y `getAvailableTables`.
- Añadida prueba de regresión `TPV UI desacoplada`.
- El TPV mantiene la interfaz existente para no romper la operación.

# 4.0.1-stable-rc24-qa002

- Centro de Calidad accesible mediante un botón visible en la barra superior.
- Pruebas de regresión disponibles directamente en el Centro de Calidad.
- Eliminado el parche frágil que insertaba botones con `setTimeout`.
- Nuevo atajo `Ctrl + Alt + T` para ejecutar la suite de regresión.
- Exportación del último informe de pruebas en JSON.

# MdR ERP 4.0.1 Stable RC22 — Validación operativa integral

- Añadida prueba end-to-end del flujo Reserva → Mesa → TPV → KDS → Caja → Inventario → Cierre.
- Verificada la reserva de mesa y el cambio de estados operativos.
- Verificado el bloqueo de doble envío y doble cobro.
- Verificado que el inventario se consume una sola vez.
- Verificado que Caja registra una sola venta.
- Verificada la finalización de reserva y liberación de mesa.
- Integrada la prueba en el Centro de Calidad / Pruebas de regresión.

# Changelog

## 4.0.0-core.1
- Nuevo núcleo central compatible con la versión 3.0.
- Configuración, logger y DataStore transaccional.
- Servicios de dominio iniciales.
- Componentes DataGrid y Modal reutilizables.
- Diagnóstico del Core mediante `CRMCore.health()`.

## 4.0.0-core.2
- Añadidos permisos granulares por acción y sucursal.
- Servicios de clientes, reservas, TPV, inventario y caja con validación y autorización.
- Campana de notificaciones funcional y panel lateral persistente.
- Alertas automáticas de stock, ventas, permisos y errores de módulos.
- Integración visual sin romper las APIs heredadas.

## 4.0.0-core.3
- Motor de automatizaciones configurable y persistente.
- Reglas para stock, ventas, reservas próximas, mesas abiertas y descuadres de caja.
- Centro de automatizaciones accesible con Ctrl+Alt+M.
- Buscador global accesible con Ctrl+K para módulos y entidades.
- Registro de ejecuciones, errores y comprobaciones manuales.
- Nuevos componentes visuales reutilizables para el Core.

## 4.0.0-core.4 — Calidad y recuperación
- Suite de pruebas de regresión ejecutable desde el Centro de estabilidad.
- Pruebas no destructivas del Core, EventBus, DataStore, servicios, permisos, almacenamiento, reservas, inventario y TPV.
- Historial persistente de resultados de pruebas.
- Gestor de puntos de recuperación con conservación de las últimas cinco instantáneas.
- Validación estructural de copias JSON antes de restaurarlas.
- Creación automática de un punto de recuperación antes de importar una copia.
- Nuevas funciones de recuperación y diagnóstico integradas en Ctrl+Alt+Q.

## 4.1.0-kds-pro
- KDS con estados por plato y estaciones de preparación.
- Tiempos objetivo, prioridades, vista compacta y pantalla completa.
- Notificaciones y sonido opcional.
- Integración reforzada con el envío de comandas desde TPV.


## 4.2.0 — Comandero táctil
- Nueva vista Comandero para móviles y tablets.
- Selección visual de mesas por sucursal y estado.
- Catálogo por categorías con búsqueda instantánea.
- Carrito persistente por camarero.
- Notas y cantidades por plato.
- Guardado y recuperación de cuentas abiertas.
- Envío directo de comandas al KDS Pro.
- Trazabilidad de camarero, mesa, cuenta y comanda.
- Diseño responsive y controles táctiles.

## Sprint 9.7 — Inventario Inteligente
- Nuevo panel de existencias basado en el Maestro de Productos.
- Valoración del inventario y alertas de stock.
- Entradas, salidas, mermas y ajustes manuales.
- Historial de movimientos con trazabilidad por producto.

## 4.0.0-mx.1 — Localización Cholula, Puebla
- Moneda predeterminada MXN.
- Locale es-MX.
- Zona horaria America/Mexico_City.
- Configuración regional centralizada.
- Etiquetas monetarias adaptadas a México.

## 4.0.0-alpha.2
- Centro de Dirección conectado a datos reales.
- Servicio centralizado de KPIs.
- Ventas, propinas, reservas, inventario y pedidos en la vista ejecutiva.
- Motor inicial de decisiones y oportunidades.

## 4.0.0-alpha.3
- Integrado el módulo de Escandallos y Rentabilidad.
- Añadido MdRRentabilidadService.
- Añadidos beneficio estimado, Food Cost y margen al Centro de Dirección.
- Añadidas alertas de platos con margen bajo.
- Adaptado el módulo a MXN e IVA mexicano.

## 4.0.0-alpha.4
- Incorporado Maestro de Empleados modular.
- Completado el bloque inicial de cinco datos maestros.
- Actualizada la identidad del login a MdR ERP.

## 4.0.1 Stable RC1 — Estabilización de Personal

- Corregido BUG-001: el botón «Nuevo empleado» no abría el formulario.
- Reconstruida la gestión de eventos del módulo Personal.
- Añadido modal aislado del sistema global de modales.
- Alta, edición, activación, desactivación, búsqueda y filtros sin renderizados destructivos.
- Mejorada la generación de identificadores de empleados.

## 4.0.1 Stable RC2
- Reconstruido el módulo Clientes con repositorio, servicio y eventos aislados.
- Corregidos alta, edición, consulta, eliminación, búsqueda, filtros y persistencia.
- BUG-002 marcado como resuelto pendiente de validación del usuario.

## 4.0.1 Stable RC3 — Proveedores
- Reconstruido el flujo de alta y edición de proveedores.
- Adaptados los datos fiscales a México mediante RFC.
- Añadidos activar, desactivar, eliminar, buscar y filtrar.
- Eventos aislados dentro del módulo para evitar interferencias.
- Persistencia validada sobre ProveedorRepository/localStorage.
- Corregido BUG-003A: gestión inestable de proveedores.

## 4.0.1 Stable RC4 — Compras
- Estabilización completa de Pedidos de Compra.
- Eventos limitados al módulo, sin capturar botones globales.
- Alta y edición de pedidos con actualización parcial del formulario.
- Consulta protegida de pedidos ya recibidos o cerrados.
- Eliminación limitada a pedidos borrador o cancelados.
- Apertura directa del pedido seleccionado en Recepciones.
- Recepción transaccional con reversión automática si falla cualquier paso.
- Registro de stock anterior y posterior en movimientos de inventario.
- Validación de cantidades para impedir recepciones superiores a lo pendiente.

## 4.0.1 Stable RC5 — Inventario
- Centralizada la lógica de existencias en `InventarioService`.
- Movimientos manuales con reversión si falla el registro de trazabilidad.
- Validación de stock negativo y cantidades inválidas.
- Integración conservada con recepciones de compras.
- Añadido evento `inventory:stock-updated`.
- Añadido documento de aceptación de Inventario.

## 4.0.1 Stable RC6 — Maestro de Productos
- Estabilización de alta, edición, búsqueda, filtros y activación de productos.
- Actualización parcial sin destruir eventos ni modal.
- Unidades de compra/consumo y factor de conversión.
- IVA mexicano 0 %, 8 % y 16 %.
- Validación de código de barras y duplicados.
- Integración compatible con Compras e Inventario.

## 4.0.1 Stable RC7 — Escandallos
- Estabilizado el módulo de Escandallos y Rentabilidad.
- Corregida la configuración de IVA para México: 0 %, 8 % y 16 %.
- Añadida conversión automática entre unidad de compra y unidad de consumo.
- Corregida la pérdida de eventos después de buscar, filtrar o redibujar la vista.
- Centralizado el cálculo del coste unitario de consumo.
- Añadidos eventos `products:changed` y `recipes:changed` mediante CRMEventBus.
- Añadida auditoría de alta y modificación de platos.
- Añadido documento de aceptación del RC7.

## 4.0.1 Stable RC8 — Motor de Rentabilidad
- Nuevo módulo independiente `Rentabilidad e Ingeniería de Menú`.
- Análisis por periodos de 7, 30, 90 días o histórico completo.
- KPIs de ventas analizadas, coste estimado, beneficio bruto, margen y food cost.
- Clasificación automática de platos en Estrellas, Caballos de batalla, Puzzles y Perros.
- Recomendaciones accionables para dirección según popularidad y margen.
- Rentabilidad agregada por familia de platos.
- Mejorado `MdRRentabilidadService` con histórico por periodo, ingeniería de menú y recomendaciones.
- Separado el Maestro de Escandallos del panel ejecutivo de Rentabilidad.

## 4.0.1 Stable RC9 — Centro de Dirección
- Rediseño completo del Centro de Dirección.
- Métricas accionables de ventas, beneficio, Food Cost, ticket, reservas, inventario y compras.
- Alertas operativas y oportunidades automáticas.
- Lista persistente de acciones del gerente.
- Servicio central de Dirección y ampliación del servicio KPI.

## 4.0.1 Stable RC11 — Identidad y versionado

- Unificado el nombre del producto como **MdR ERP**.
- Sincronizada la versión `4.0.1-stable-rc11` en `VERSION`, configuración y Core.
- Conservado `MESON_CRM_VERSION` como alias de compatibilidad temporal.
- Añadido documento de aceptación de AUD-001.


## 4.0.1 Stable RC12 — Seguridad de autenticación

- Eliminadas las contraseñas en texto plano del código y de la pantalla de acceso.
- Sustituidas por hashes SHA-256 con sal individual por usuario.
- Añadido bloqueo temporal tras cinco intentos fallidos.
- Añadida expiración de sesión a las ocho horas.
- La sesión y el usuario autenticado ya no conservan hashes ni sales.
- El inicio de sesión pasa a validación asíncrona mediante Web Crypto API.
- Añadido documento de aceptación de AUD-002 y limitaciones de seguridad del modo local.

## 4.0.1-stable-rc13

- AUD-003: catálogo central de scripts del núcleo, módulos y compatibilidad.
- Diagnóstico de arquitectura híbrida y scripts heredados cargados.
- Detección de scripts duplicados y no catalogados.
- Sin retirada de código legado para preservar estabilidad.

## 4.0.1 Stable RC14 — Persistencia unificada

- AUD-004: creada la fachada central `CRMStorage`.
- `StorageManager` pasa a delegar en la fachada común.
- Migrados servicios, repositorios, componentes y módulos activos.
- Añadidos eventos, métricas, diagnóstico y manejo uniforme de errores.
- Conservadas las claves y datos existentes sin migración destructiva.

## 4.0.1-stable-rc15 — AUD-006 InventarioService único

- Centralizada la modificación del stock en `InventarioService`.
- Migradas recepciones de Compras, TPV y KDS al servicio común.
- Eliminadas las implementaciones duplicadas de `tpvReduceStock`.
- Añadido consumo por escandallo y soporte para venta directa.
- Añadida protección contra doble descuento de una misma venta.
- Añadida reversión completa ante stock insuficiente o error de movimiento.
- Corregido el orden de carga del módulo de Inventario.
- Añadidas 9 pruebas automáticas del servicio.

## 4.0.1-stable-rc16 — Refactor TPV fase 1
- Añadidos `TPVRepository` y `TPVService`.
- La interfaz TPV deja de escribir directamente cuentas y pedidos.
- El cobro coordina Inventario, Caja, pedido y cierre de cuenta mediante una transacción reversible.
- Se exige una caja abierta antes de cobrar.
- Las líneas conservan `platoId` además del nombre para mejorar la trazabilidad.
- El envío a cocina y el historial usan el servicio central.

## 4.0.1-stable-rc17 — TPV transaccional fase 2

- Caja separada en `CajaRepository` y `CajaService`.
- TPV deja de depender directamente de la implementación de caja heredada.
- Nuevo `TicketService` para validar, renderizar e imprimir tickets.
- Cobros mixtos calculan correctamente el efectivo teórico de caja.
- Aperturas, movimientos y cierres de caja pasan por un único servicio.
- Se mantiene `CashRegister` como alias temporal de compatibilidad.
- Añadida prueba de integración de cobro, caja y reversión por falta de stock.

## 4.0.1-stable-rc18 — Caja estabilizada

- Unificación de cálculos mediante `CajaService`.
- Corrección de pagos mixtos en efectivo teórico.
- Separación de propinas y ventas netas.
- Resumen de sesión y cierre auditado.
- Pruebas de integración de Caja.

## 4.0.1-stable-rc19
- Añadido `KDSService` para centralizar estados de comandas.
- Bloqueados reenvíos duplicados a cocina por cuenta activa.
- KDS y KDS Pro migrados al servicio de estados.
- Comandero migrado a `TPVService` y `TPVRepository`.
- Añadido cobro de comanda existente sin crear pedidos duplicados.
- Añadidas pruebas de integración KDS/TPV/Caja/Inventario.

## 4.0.1-stable-rc20 — Sincronización operativa de mesas
- Añadido `MesaService` como punto único para sincronizar estados de mesa.
- Cuenta abierta → ocupada.
- Comanda enviada o en preparación → cocina.
- Comanda servida → cuenta.
- Cobro → limpieza.
- Limpieza finalizada → libre.
- Integración mediante eventos TPV/KDS sin acoplar las interfaces.
- Añadidas pruebas de integración del ciclo operativo de mesa.

## 4.0.1-stable-rc21 — Reservas y Hostess integradas
- Añadido ReservaService como punto único para guardar y cambiar estados de reservas.
- Sincronización automática Reserva → Mesa: reservada, ocupada y liberada.
- Ciclo de estados validado y bloqueo de transiciones inválidas.
- Integración de sentado de clientes con apertura del TPV.
- Finalización de reserva vinculada al cobro existente.
- Añadida prueba de integración reservas + mesas.

## 4.0.1-stable-rc23-qa001

- QA-001: la suite visible de regresión ejecuta cinco flujos de integración además de las comprobaciones del núcleo.
- Se cargan explícitamente las pruebas de Caja, TPV, KDS, Mesas y operación end-to-end.
- Añadida documentación técnica inicial en `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/TESTS.md` y `docs/ROADMAP.md`.
- Se mantiene el acceso desde `Ctrl + Alt + Q` → `Pruebas de regresión`.
