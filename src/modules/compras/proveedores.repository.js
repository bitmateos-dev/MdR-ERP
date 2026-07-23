(function (global) {
    'use strict';

    const STORAGE_KEY = 'meson_crm_proveedores_v1';

    function readAll() {
        try {
            const data = global.CRMStorage.get(STORAGE_KEY, []);

            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error(
                '[ProveedorRepository] Error leyendo proveedores:',
                error
            );

            return [];
        }
    }

    function saveAll(proveedores) {
        global.CRMStorage.set(STORAGE_KEY, proveedores);
    }

    global.ProveedorRepository = {
        getAll() {
            return readAll();
        },

        getById(id) {
            return (
                readAll().find(
                    (proveedor) => proveedor.id === id
                ) || null
            );
        },

        create(proveedor) {
            const proveedores = readAll();

            proveedores.push(proveedor);
            saveAll(proveedores);

            return proveedor;
        },

        update(id, changes) {
            const proveedores = readAll();

            const index = proveedores.findIndex(
                (proveedor) => proveedor.id === id
            );

            if (index < 0) {
                return null;
            }

            proveedores[index] = {
                ...proveedores[index],
                ...changes
            };

            saveAll(proveedores);

            return proveedores[index];
        },

        delete(id) {
            const proveedores = readAll();

            const exists = proveedores.some(
                (proveedor) => proveedor.id === id
            );

            if (!exists) {
                return false;
            }

            saveAll(
                proveedores.filter(
                    (proveedor) => proveedor.id !== id
                )
            );

            return true;
        },

        replaceAll(proveedores) {
            saveAll(
                Array.isArray(proveedores)
                    ? proveedores
                    : []
            );
        }
    };
})(window);