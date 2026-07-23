const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const products = [
  { id: 'p1', nombre: 'Pollo', stockActual: 10, stockMinimo: 2, unidadConsumo: 'kg', precioCompra: 80, activo: true, tipoUso: 'ingrediente' },
  { id: 'p2', nombre: 'Refresco', stockActual: 8, stockMinimo: 2, unidadConsumo: 'unidad', precioCompra: 20, activo: true, tipoUso: 'venta_directa' }
];
const movements = [];
const dishes = [{ id: 'd1', nombre: 'Mole Poblano', raciones: 1, ingredientes: [{ productoId: 'p1', productoNombre: 'Pollo', cantidad: 0.25 }] }];

const window = {
  ProductosService: {
    getAll: () => products.map(x => ({...x})),
    getById: id => products.find(x => x.id === id) || null,
    getFamilies: () => [],
    update: (id, patch) => {
      const item = products.find(x => x.id === id);
      if (!item) return { ok: false, message: 'No encontrado' };
      Object.assign(item, patch);
      return { ok: true, producto: {...item} };
    }
  },
  ProductosRepository: { replaceAll: items => { products.splice(0, products.length, ...items.map(x => ({...x}))); } },
  MovimientoInventarioService: {
    getAll: () => movements.map(x => ({...x})),
    getByProduct: id => movements.filter(x => x.productoId === id),
    register: input => { const movement = { id: `m${movements.length+1}`, ...input }; movements.push(movement); return { ok: true, movement }; }
  },
  MovimientoInventarioRepository: { replaceAll: items => { movements.splice(0, movements.length, ...items.map(x => ({...x}))); } },
  PlatosService: { getAll: () => dishes.map(x => ({...x, ingredientes: x.ingredientes.map(i => ({...i}))})) },
  CRMEventBus: { emit: () => {} }
};
window.window = window;
const context = vm.createContext({ window, console, Date, Number, String, Math, Map, Set, Array, Object, Error });
vm.runInContext(fs.readFileSync('src/modules/inventario/inventario.service.js', 'utf8'), context);
const service = window.InventarioService;

let result = service.addStock('p1', 2, { observaciones: 'Recepción', documento: 'PED-1' });
assert.equal(result.ok, true);
assert.equal(products[0].stockActual, 12);

result = service.removeStock('p1', 1, { observaciones: 'Salida manual' });
assert.equal(result.ok, true);
assert.equal(products[0].stockActual, 11);

result = service.removeStock('p1', 99, { observaciones: 'Salida imposible' });
assert.equal(result.ok, false);
assert.equal(products[0].stockActual, 11);

const order = { id: 101, sucursal: 'cholula', items: [{ plato: 'Mole Poblano', cantidad: 2 }, { plato: 'Refresco', cantidad: 3 }] };
result = service.consumeOrder(order, { usuario: 'test' });
assert.equal(result.ok, true);
assert.equal(products[0].stockActual, 10.5);
assert.equal(products[1].stockActual, 5);
assert.equal(order.inventarioAplicado, true);

const movementCount = movements.length;
result = service.consumeOrder(order, { usuario: 'test' });
assert.equal(result.ok, true);
assert.equal(result.alreadyApplied, true);
assert.equal(movements.length, movementCount);

console.log('InventarioService: 9 pruebas superadas');
