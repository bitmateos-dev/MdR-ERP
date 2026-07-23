(function (global) {
    'use strict';

    const STORAGE_KEY = 'meson_crm_pedidos_compra_v1';

    function readAll() {
        try {
            const data = global.CRMStorage.get(STORAGE_KEY, []);

            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error(
                '[PedidoRepository] Error leyendo pedidos:',
                error
            );

            return [];
        }
    }

    function saveAll(pedidos) {
        global.CRMStorage.set(STORAGE_KEY, pedidos);
    }

    global.PedidoRepository = {
        getAll() {
            return readAll();
        },

        getById(id) {
            return (
                readAll().find(
                    (pedido) => pedido.id === id
                ) || null
            );
        },

        create(pedido) {
            const pedidos = readAll();

            pedidos.push(pedido);
            saveAll(pedidos);

            return pedido;
        },

        update(id, changes) {
            const pedidos = readAll();

            const index = pedidos.findIndex(
                (pedido) => pedido.id === id
            );

            if (index < 0) {
                return null;
            }

            pedidos[index] = {
                ...pedidos[index],
                ...changes
            };

            saveAll(pedidos);

            return pedidos[index];
        },

        delete(id) {
            const pedidos = readAll();

            const exists = pedidos.some(
                (pedido) => pedido.id === id
            );

            if (!exists) {
                return false;
            }

            saveAll(
                pedidos.filter(
                    (pedido) => pedido.id !== id
                )
            );

            return true;
        },

        replaceAll(pedidos) {
            saveAll(
                Array.isArray(pedidos)
                    ? pedidos
                    : []
            );
        }
    };
})(window);