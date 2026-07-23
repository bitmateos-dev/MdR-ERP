// ========================================
// MESÓN DE LOS REYES — Base de Datos
// ========================================

const CRM_DATA = {
    sucursales: [
        {
            id: 'plazaviva',
            nombre: 'Sucursal PLAZA VIVA',
            direccion: 'Carretera a Santa Isabel Km 2 (frente a la entrada de residentes, Val\'Quirico), Tlaxcala, México',
            telefono: '221 406 1064',
            email: 'reservaciones@mesondelosreyes.com.mx',
            capacidad: 80,
            mesas: 24,
            horario: '13:00 - 16:00 | 20:00 - 00:00',
            gerente: 'Carlos Martínez',
            estado: 'abierto'
        },
        {
            id: 'puebla',
            nombre: 'Sucursal Puebla',
            direccion: 'Calle 5 Sur 4108, Col Gabriel Pastor, Puebla, PU 72420, México',
            telefono: '221 517 1263',
            email: 'reservaciones@mesondelosreyes.com.mx',
            capacidad: 60,
            mesas: 18,
            horario: '13:00 - 16:00 | 20:00 - 23:30',
            gerente: 'Laura Gómez',
            estado: 'abierto'
        }
    ],

    clientes: [
        {
            id: 1,
            nombre: 'Roberto Méndez',
            telefono: '+34 612 345 678',
            email: 'roberto.mendez@email.com',
            tipo: 'VIP',
            visitas: 24,
            gastoTotal: 4200,
            ultimaVisita: '2026-07-15',
            preferencias: 'Mesa junto a la ventana, vino tinto Rioja',
            alergias: 'Ninguna',
            cumpleanos: '1985-03-12',
            sucursalFavorita: 'plazaviva',
            rating: 4.9,
            notas: 'Cliente muy fiel. Le encanta el pulpo a la gallega.'
        },
        {
            id: 2,
            nombre: 'María López',
            telefono: '+34 623 456 789',
            email: 'maria.lopez@email.com',
            tipo: 'Regular',
            visitas: 18,
            gastoTotal: 2850,
            ultimaVisita: '2026-07-14',
            preferencias: 'Menú del día, agua sin gas',
            alergias: 'Mariscos',
            cumpleanos: '1990-08-25',
            sucursalFavorita: 'puebla',
            rating: 4.7,
            notas: 'Viene los fines de semana con su familia.'
        },
        {
            id: 3,
            nombre: 'Javier Ruiz',
            telefono: '+34 634 567 890',
            email: 'javier.ruiz@email.com',
            tipo: 'Nuevo',
            visitas: 3,
            gastoTotal: 890,
            ultimaVisita: '2026-07-16',
            preferencias: 'Cerveza artesanal, tapas variadas',
            alergias: 'Ninguna',
            cumpleanos: '1988-11-03',
            sucursalFavorita: 'plazaviva',
            rating: 5.0,
            notas: 'Muy entusiasta. Recomendó a varios amigos.'
        },
        {
            id: 4,
            nombre: 'Carmen Sánchez',
            telefono: '+34 645 678 901',
            email: 'carmen.sanchez@email.com',
            tipo: 'VIP',
            visitas: 31,
            gastoTotal: 5600,
            ultimaVisita: '2026-07-17',
            preferencias: 'Champagne, jamón ibérico de bellota',
            alergias: 'Gluten',
            cumpleanos: '1975-05-20',
            sucursalFavorita: 'puebla',
            rating: 4.8,
            notas: 'Celebra su aniversario aquí cada año. Muy exigente.'
        },
        {
            id: 5,
            nombre: 'Antonio Fernández',
            telefono: '+34 656 789 012',
            email: 'antonio.fernandez@email.com',
            tipo: 'Regular',
            visitas: 12,
            gastoTotal: 1800,
            ultimaVisita: '2026-07-10',
            preferencias: 'Cocido madrileño los domingos',
            alergias: 'Ninguna',
            cumpleanos: '1960-01-15',
            sucursalFavorita: 'plazaviva',
            rating: 4.5,
            notas: 'Siempre pide el mismo plato. Cliente de toda la vida.'
        },
        {
            id: 6,
            nombre: 'Isabel Torres',
            telefono: '+34 667 890 123',
            email: 'isabel.torres@email.com',
            tipo: 'Nuevo',
            visitas: 1,
            gastoTotal: 120,
            ultimaVisita: '2026-07-18',
            preferencias: 'Vegetariano, vino blanco',
            alergias: 'Lactosa',
            cumpleanos: '1995-09-08',
            sucursalFavorita: 'plazaviva',
            rating: 4.0,
            notas: 'Primera visita. Muy interesada en el menú vegetariano.'
        },
        {
            id: 7,
            nombre: 'Miguel Ángel Herrera',
            telefono: '+34 678 901 234',
            email: 'ma.herrera@email.com',
            tipo: 'VIP',
            visitas: 45,
            gastoTotal: 7800,
            ultimaVisita: '2026-07-17',
            preferencias: 'Salón privado para reuniones de negocios',
            alergias: 'Ninguna',
            cumpleanos: '1970-12-01',
            sucursalFavorita: 'plazaviva',
            rating: 4.9,
            notas: 'Trae clientes importantes. Siempre pide la cuenta empresa.'
        },
        {
            id: 8,
            nombre: 'Lucía Martín',
            telefono: '+34 689 012 345',
            email: 'lucia.martin@email.com',
            tipo: 'Regular',
            visitas: 9,
            gastoTotal: 1350,
            ultimaVisita: '2026-07-12',
            preferencias: 'Postres caseros, café solo',
            alergias: 'Frutos secos',
            cumpleanos: '1982-06-18',
            sucursalFavorita: 'puebla',
            rating: 4.6,
            notas: 'Bloguera gastronómica. Publicó reseña positiva.'
        }
    ],

    reservas: [
        {
            id: 1,
            clienteId: 1,
            clienteNombre: 'Roberto Méndez',
            fecha: '2026-07-18',
            hora: '21:00',
            personas: 4,
            mesa: 'Mesa 8',
            sucursal: 'plazaviva',
            estado: 'confirmada',
            notas: 'Aniversario de bodas. Decorar mesa.',
            creada: '2026-07-10'
        },
        {
            id: 2,
            clienteId: 4,
            clienteNombre: 'Carmen Sánchez',
            fecha: '2026-07-18',
            hora: '21:30',
            personas: 6,
            mesa: 'Salón Privado',
            sucursal: 'puebla',
            estado: 'confirmada',
            notas: 'Cumpleaños. Traer tarta sin gluten.',
            creada: '2026-07-15'
        },
        {
            id: 3,
            clienteId: 7,
            clienteNombre: 'Miguel Ángel Herrera',
            fecha: '2026-07-18',
            hora: '20:00',
            personas: 8,
            mesa: 'Mesa 15',
            sucursal: 'plazaviva',
            estado: 'confirmada',
            notas: 'Reunión de negocios. Factura a empresa XYZ.',
            creada: '2026-07-14'
        },
        {
            id: 4,
            clienteId: 2,
            clienteNombre: 'María López',
            fecha: '2026-07-18',
            hora: '14:00',
            personas: 3,
            mesa: 'Mesa 3',
            sucursal: 'puebla',
            estado: 'sentados',
            notas: 'Almuerzo familiar. Sin mariscos.',
            creada: '2026-07-17'
        },
        {
            id: 5,
            clienteId: 5,
            clienteNombre: 'Antonio Fernández',
            fecha: '2026-07-18',
            hora: '14:30',
            personas: 2,
            mesa: 'Mesa 1',
            sucursal: 'plazaviva',
            estado: 'pagada',
            notas: 'Cocido madrileño como siempre.',
            creada: '2026-07-18'
        },
        {
            id: 6,
            clienteId: 6,
            clienteNombre: 'Isabel Torres',
            fecha: '2026-07-18',
            hora: '21:00',
            personas: 2,
            mesa: 'Mesa 5',
            sucursal: 'plazaviva',
            estado: 'confirmada',
            notas: 'Primera visita. Opciones vegetarianas.',
            creada: '2026-07-17'
        },
        {
            id: 7,
            clienteId: 3,
            clienteNombre: 'Javier Ruiz',
            fecha: '2026-07-19',
            hora: '21:30',
            personas: 4,
            mesa: 'Mesa 10',
            sucursal: 'plazaviva',
            estado: 'pendiente',
            notas: 'Con amigos. Cerveza artesanal.',
            creada: '2026-07-17'
        },
        {
            id: 8,
            clienteId: 8,
            clienteNombre: 'Lucía Martín',
            fecha: '2026-07-19',
            hora: '14:00',
            personas: 2,
            mesa: 'Mesa 6',
            sucursal: 'puebla',
            estado: 'confirmada',
            notas: 'Viene a probar los nuevos postres.',
            creada: '2026-07-16'
        },
        {
            id: 9,
            clienteId: null,
            clienteNombre: 'Familia García',
            fecha: '2026-07-18',
            hora: '20:30',
            personas: 6,
            mesa: 'Mesa 12',
            sucursal: 'plazaviva',
            estado: 'confirmada',
            notas: 'Reserva por teléfono. Celebración familiar.',
            creada: '2026-07-16'
        },
        {
            id: 10,
            clienteId: null,
            clienteNombre: 'Cena Empresarial XYZ',
            fecha: '2026-07-18',
            hora: '21:00',
            personas: 12,
            mesa: 'Salón Privado',
            sucursal: 'puebla',
            estado: 'confirmada',
            notas: 'Menú cerrado $45/persona. Factura empresa.',
            creada: '2026-07-12'
        }
    ],

    menu: [
        {
            id: 1,
            categoria: 'Entrantes',
            nombre: 'Jamón Ibérico de Bellota',
            descripcion: 'Corte manual de jamón ibérico de bellota, servido con pan cristal',
            precio: 28,
            coste: 12,
            disponible: true,
            popularidad: 95,
            alergenos: ['gluten'],
            imagen: '🥓'
        },
        {
            id: 2,
            categoria: 'Entrantes',
            nombre: 'Pulpo a la Gallega',
            descripcion: 'Pulpo cocido a la gallega con pimentón de la Vera, aceite de oliva y patatas',
            precio: 24,
            coste: 10,
            disponible: true,
            popularidad: 92,
            alergenos: [],
            imagen: '🐙'
        },
        {
            id: 3,
            categoria: 'Entrantes',
            nombre: 'Queso Manchego Curado',
            descripcion: 'Tabla de queso manchego curado con membrillo y nueces',
            precio: 16,
            coste: 6,
            disponible: true,
            popularidad: 78,
            alergenos: ['lactosa', 'frutos secos'],
            imagen: '🧀'
        },
        {
            id: 4,
            categoria: 'Principales',
            nombre: 'Cocido Madrileño',
            descripcion: 'Cocido tradicional madrileño con garbanzos, verduras, carne y fideos',
            precio: 18,
            coste: 7,
            disponible: true,
            popularidad: 88,
            alergenos: ['gluten'],
            imagen: '🍲'
        },
        {
            id: 5,
            categoria: 'Principales',
            nombre: 'Chuletón de Ávila',
            descripcion: 'Chuletón de ternera de Ávila a la parrilla, 800g para compartir',
            precio: 45,
            coste: 22,
            disponible: true,
            popularidad: 90,
            alergenos: [],
            imagen: '🥩'
        },
        {
            id: 6,
            categoria: 'Principales',
            nombre: 'Bacalao al Pil Pil',
            descripcion: 'Lomos de bacalao desalado con salsa pil pil tradicional vasca',
            precio: 26,
            coste: 11,
            disponible: true,
            popularidad: 85,
            alergenos: ['pescado'],
            imagen: '🐟'
        },
        {
            id: 7,
            categoria: 'Principales',
            nombre: 'Tortilla Española Tradicional',
            descripcion: 'Tortilla de patatas con cebolla confitada, punto perfecto',
            precio: 14,
            coste: 4,
            disponible: true,
            popularidad: 82,
            alergenos: ['huevo'],
            imagen: '🍳'
        },
        {
            id: 8,
            categoria: 'Postres',
            nombre: 'Tarta de Queso Casera',
            descripcion: 'Tarta de queso al horno con coulis de frutos rojos',
            precio: 8,
            coste: 2.5,
            disponible: true,
            popularidad: 96,
            alergenos: ['lactosa', 'huevo'],
            imagen: '🍰'
        },
        {
            id: 9,
            categoria: 'Postres',
            nombre: 'Flan de Huevo',
            descripcion: 'Flan casero de huevo con caramelo líquido',
            precio: 6,
            coste: 1.5,
            disponible: true,
            popularidad: 75,
            alergenos: ['huevo', 'lactosa'],
            imagen: '🍮'
        },
        {
            id: 10,
            categoria: 'Bebidas',
            nombre: 'Vino Tinto Rioja Reserva',
            descripcion: 'Marqués de Riscal Reserva, D.O.Ca Rioja',
            precio: 32,
            coste: 14,
            disponible: true,
            popularidad: 89,
            alergenos: ['sulfitos'],
            imagen: '🍷'
        },
        {
            id: 11,
            categoria: 'Bebidas',
            nombre: 'Cerveza Artesanal IPA',
            descripcion: 'Cerveza artesanal local, estilo IPA, 33cl',
            precio: 5,
            coste: 1.8,
            disponible: true,
            popularidad: 80,
            alergenos: ['gluten'],
            imagen: '🍺'
        },
        {
            id: 12,
            categoria: 'Bebidas',
            nombre: 'Sangría de la Casa',
            descripcion: 'Sangría tradicional con vino tinto, frutas frescas y especias',
            precio: 18,
            coste: 5,
            disponible: true,
            popularidad: 87,
            alergenos: ['sulfitos'],
            imagen: '🍹'
        }
    ],

    inventario: [
        {
            id: 1,
            producto: 'Jamón Ibérico de Bellota',
            categoria: 'Alimentos',
            sucursal: 'plazaviva',
            stock: 2,
            stockMinimo: 5,
            unidad: 'unidades',
            proveedor: 'Jamonería La Dehesa',
            ultimaCompra: '2026-07-10',
            precioCompra: 180,
            estado: 'critico'
        },
        {
            id: 2,
            producto: 'Jamón Ibérico de Bellota',
            categoria: 'Alimentos',
            sucursal: 'puebla',
            stock: 4,
            stockMinimo: 5,
            unidad: 'unidades',
            proveedor: 'Jamonería La Dehesa',
            ultimaCompra: '2026-07-12',
            precioCompra: 180,
            estado: 'bajo'
        },
        {
            id: 3,
            producto: 'Vino Tinto Rioja Reserva',
            categoria: 'Bebidas',
            sucursal: 'plazaviva',
            stock: 15,
            stockMinimo: 10,
            unidad: 'botellas',
            proveedor: 'Bodegas Marqués de Riscal',
            ultimaCompra: '2026-07-05',
            precioCompra: 14,
            estado: 'ok'
        },
        {
            id: 4,
            producto: 'Vino Tinto Rioja Reserva',
            categoria: 'Bebidas',
            sucursal: 'puebla',
            stock: 8,
            stockMinimo: 10,
            unidad: 'botellas',
            proveedor: 'Bodegas Marqués de Riscal',
            ultimaCompra: '2026-07-08',
            precioCompra: 14,
            estado: 'bajo'
        },
        {
            id: 5,
            producto: 'Queso Manchego Curado',
            categoria: 'Alimentos',
            sucursal: 'plazaviva',
            stock: 0.8,
            stockMinimo: 2,
            unidad: 'kg',
            proveedor: 'Quesería La Mancha',
            ultimaCompra: '2026-07-01',
            precioCompra: 22,
            estado: 'critico'
        },
        {
            id: 6,
            producto: 'Queso Manchego Curado',
            categoria: 'Alimentos',
            sucursal: 'puebla',
            stock: 1.2,
            stockMinimo: 2,
            unidad: 'kg',
            proveedor: 'Quesería La Mancha',
            ultimaCompra: '2026-07-03',
            precioCompra: 22,
            estado: 'bajo'
        },
        {
            id: 7,
            producto: 'Pulpo Fresco',
            categoria: 'Alimentos',
            sucursal: 'plazaviva',
            stock: 12,
            stockMinimo: 8,
            unidad: 'kg',
            proveedor: 'Pescadería El Puerto',
            ultimaCompra: '2026-07-18',
            precioCompra: 18,
            estado: 'ok'
        },
        {
            id: 8,
            producto: 'Pulpo Fresco',
            categoria: 'Alimentos',
            sucursal: 'puebla',
            stock: 6,
            stockMinimo: 8,
            unidad: 'kg',
            proveedor: 'Pescadería El Puerto',
            ultimaCompra: '2026-07-17',
            precioCompra: 18,
            estado: 'bajo'
        },
        {
            id: 9,
            producto: 'Patatas',
            categoria: 'Alimentos',
            sucursal: 'plazaviva',
            stock: 25,
            stockMinimo: 15,
            unidad: 'kg',
            proveedor: 'Huerta Local',
            ultimaCompra: '2026-07-15',
            precioCompra: 1.2,
            estado: 'ok'
        },
        {
            id: 10,
            producto: 'Patatas',
            categoria: 'Alimentos',
            sucursal: 'puebla',
            stock: 20,
            stockMinimo: 15,
            unidad: 'kg',
            proveedor: 'Huerta Local',
            ultimaCompra: '2026-07-16',
            precioCompra: 1.2,
            estado: 'ok'
        }
    ],

    mesas: {
        plazaviva: [
            { id: 'M1', numero: 1, capacidad: 2, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'M2', numero: 2, capacidad: 2, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'M3', numero: 3, capacidad: 4, estado: 'ocupada', zona: 'Salón Principal', reservaId: 4, unidas: [] },
            { id: 'M4', numero: 4, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'M5', numero: 5, capacidad: 2, estado: 'reservada', zona: 'Ventana', reservaId: 6, unidas: [] },
            { id: 'M6', numero: 6, capacidad: 6, estado: 'libre', zona: 'Ventana', unidas: [] },
            { id: 'M7', numero: 7, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'M8', numero: 8, capacidad: 4, estado: 'reservada', zona: 'Salón Principal', reservaId: 1, unidas: [] },
            { id: 'M9', numero: 9, capacidad: 2, estado: 'libre', zona: 'Barra', unidas: [] },
            { id: 'M10', numero: 10, capacidad: 4, estado: 'reservada', zona: 'Terraza', reservaId: 7, unidas: [] },
            { id: 'M11', numero: 11, capacidad: 6, estado: 'libre', zona: 'Terraza', unidas: [] },
            { id: 'M12', numero: 12, capacidad: 6, estado: 'reservada', zona: 'Salón Principal', reservaId: 9, unidas: [] },
            { id: 'M13', numero: 13, capacidad: 2, estado: 'libre', zona: 'Barra', unidas: [] },
            { id: 'M14', numero: 14, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'M15', numero: 15, capacidad: 8, estado: 'reservada', zona: 'Salón Principal', reservaId: 3, unidas: [] },
            { id: 'SP1', numero: 'SP', capacidad: 12, estado: 'libre', zona: 'Salón Privado', unidas: [] }
        ],
        puebla: [
            { id: 'N1', numero: 1, capacidad: 2, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'N2', numero: 2, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'N3', numero: 3, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'N4', numero: 4, capacidad: 2, estado: 'libre', zona: 'Ventana', unidas: [] },
            { id: 'N5', numero: 5, capacidad: 6, estado: 'libre', zona: 'Ventana', unidas: [] },
            { id: 'N6', numero: 6, capacidad: 2, estado: 'reservada', zona: 'Salón Principal', reservaId: 8, unidas: [] },
            { id: 'N7', numero: 7, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'N8', numero: 8, capacidad: 4, estado: 'libre', zona: 'Terraza', unidas: [] },
            { id: 'N9', numero: 9, capacidad: 6, estado: 'libre', zona: 'Terraza', unidas: [] },
            { id: 'N10', numero: 10, capacidad: 2, estado: 'libre', zona: 'Barra', unidas: [] },
            { id: 'N11', numero: 11, capacidad: 4, estado: 'libre', zona: 'Barra', unidas: [] },
            { id: 'N12', numero: 12, capacidad: 4, estado: 'libre', zona: 'Salón Principal', unidas: [] },
            { id: 'SP2', numero: 'SP', capacidad: 12, estado: 'reservada', zona: 'Salón Privado', reservaId: 2, unidas: [] }
        ]
    },

    personal: [
        { id: 1, nombre: 'Carlos Martínez', puesto: 'Gerente', sucursal: 'plazaviva', telefono: '+34 611 111 111', email: 'carlos@mesondelosreyes.es', estado: 'activo' },
        { id: 2, nombre: 'Laura Gómez', puesto: 'Gerente', sucursal: 'puebla', telefono: '+34 622 222 222', email: 'laura@mesondelosreyes.es', estado: 'activo' },
        { id: 3, nombre: 'Pedro Sánchez', puesto: 'Chef Ejecutivo', sucursal: 'plazaviva', telefono: '+34 633 333 333', email: 'pedro@mesondelosreyes.es', estado: 'activo' },
        { id: 4, nombre: 'Ana Ruiz', puesto: 'Chef Ejecutiva', sucursal: 'puebla', telefono: '+34 644 444 444', email: 'ana@mesondelosreyes.es', estado: 'activo' },
        { id: 5, nombre: 'Juan López', puesto: 'Camarero', sucursal: 'plazaviva', telefono: '+34 655 555 555', email: 'juan@mesondelosreyes.es', estado: 'activo' },
        { id: 6, nombre: 'María García', puesto: 'Camarera', sucursal: 'plazaviva', telefono: '+34 666 666 666', email: 'maria@mesondelosreyes.es', estado: 'activo' },
        { id: 7, nombre: 'Luis Torres', puesto: 'Camarero', sucursal: 'puebla', telefono: '+34 677 777 777', email: 'luis@mesondelosreyes.es', estado: 'activo' },
        { id: 8, nombre: 'Carmen Díaz', puesto: 'Camarera', sucursal: 'puebla', telefono: '+34 688 888 888', email: 'carmen@mesondelosreyes.es', estado: 'vacaciones' },
        { id: 9, nombre: 'Roberto Fernández', puesto: 'Bartender', sucursal: 'plazaviva', telefono: '+34 699 999 999', email: 'roberto@mesondelosreyes.es', estado: 'activo' },
        { id: 10, nombre: 'Sofía Martín', puesto: 'Bartender', sucursal: 'puebla', telefono: '+34 600 000 000', email: 'sofia@mesondelosreyes.es', estado: 'activo' }
    ],

    pedidos: [
        { id: 1, reservaId: 4, mesa: 'Mesa 3', sucursal: 'puebla', items: [{ plato: 'Cocido Madrileño', cantidad: 2, precio: 18 }, { plato: 'Tarta de Queso', cantidad: 1, precio: 8 }, { plato: 'Cerveza Artesanal', cantidad: 3, precio: 5 }], total: 61, propina: 6, estado: 'servido', fecha: '2026-07-18', hora: '14:30' },
        { id: 2, reservaId: 5, mesa: 'Mesa 1', sucursal: 'plazaviva', items: [{ plato: 'Cocido Madrileño', cantidad: 2, precio: 18 }, { plato: 'Flan de Huevo', cantidad: 2, precio: 6 }, { plato: 'Vino Tinto Rioja', cantidad: 1, precio: 32 }], total: 80, propina: 8, estado: 'pagado', fecha: '2026-07-18', hora: '14:30' },
        { id: 3, reservaId: null, mesa: 'Mesa 7', sucursal: 'plazaviva', items: [{ plato: 'Pulpo a la Gallega', cantidad: 1, precio: 24 }, { plato: 'Jamón Ibérico', cantidad: 1, precio: 28 }, { plato: 'Sangría de la Casa', cantidad: 1, precio: 18 }], total: 70, propina: 0, estado: 'en preparación', fecha: '2026-07-18', hora: '20:15' }
    ],

    finanzas: {
        ingresosHoy: 3240,
        ingresosAyer: 2980,
        ingresosSemana: 19850,
        ingresosMes: 84700,
        gastosHoy: 1450,
        gastosAyer: 1320,
        gastosSemana: 8900,
        gastosMes: 38200,
        ventasPorCategoria: {
            'Entrantes': 3200,
            'Principales': 5800,
            'Postres': 1200,
            'Bebidas': 2100
        },
        ventasPorSucursal: {
            'plazaviva': 5200,
            'puebla': 3800
        }
    }
};

// Funciones de utilidad
const DataStore = {
    getClientes: () => CRM_DATA.clientes,
    getClienteById: (id) => CRM_DATA.clientes.find(c => c.id === id),
    addCliente: (cliente) => {
        cliente.id = Math.max(...CRM_DATA.clientes.map(c => c.id), 0) + 1;
        CRM_DATA.clientes.push(cliente);
        return cliente;
    },
    updateCliente: (id, data) => {
        const index = CRM_DATA.clientes.findIndex(c => c.id === id);
        if (index !== -1) {
            CRM_DATA.clientes[index] = { ...CRM_DATA.clientes[index], ...data };
            return CRM_DATA.clientes[index];
        }
        return null;
    },

    getReservas: (filtro = {}) => {
        let reservas = [...CRM_DATA.reservas];
        if (filtro.sucursal) reservas = reservas.filter(r => r.sucursal === filtro.sucursal);
        if (filtro.fecha) reservas = reservas.filter(r => r.fecha === filtro.fecha);
        if (filtro.estado) reservas = reservas.filter(r => r.estado === filtro.estado);
        return reservas.sort((a, b) => a.hora.localeCompare(b.hora));
    },
    addReserva: (reserva) => {
        reserva.id = Math.max(...CRM_DATA.reservas.map(r => r.id), 0) + 1;
        CRM_DATA.reservas.push(reserva);
        return reserva;
    },
    updateReserva: (id, data) => {
        const index = CRM_DATA.reservas.findIndex(r => r.id === id);
        if (index !== -1) {
            CRM_DATA.reservas[index] = { ...CRM_DATA.reservas[index], ...data };
            return CRM_DATA.reservas[index];
        }
        return null;
    },

    getInventario: (sucursal) => {
        if (sucursal) return CRM_DATA.inventario.filter(i => i.sucursal === sucursal);
        return CRM_DATA.inventario;
    },

    getMenu: () => CRM_DATA.menu,
    getMenuByCategoria: (categoria) => CRM_DATA.menu.filter(m => m.categoria === categoria),

    getMesas: (sucursal) => CRM_DATA.mesas[sucursal] || [],

    getPersonal: (sucursal) => {
        if (sucursal) return CRM_DATA.personal.filter(p => p.sucursal === sucursal);
        return CRM_DATA.personal;
    },

    getPedidos: (filtro = {}) => {
        let pedidos = [...CRM_DATA.pedidos];
        if (filtro.sucursal) pedidos = pedidos.filter(p => p.sucursal === filtro.sucursal);
        if (filtro.estado) pedidos = pedidos.filter(p => p.estado === filtro.estado);
        if (filtro.fecha) pedidos = pedidos.filter(p => p.fecha === filtro.fecha);
        if (filtro.fechaDesde) pedidos = pedidos.filter(p => p.fecha >= filtro.fechaDesde);
        if (filtro.fechaHasta) pedidos = pedidos.filter(p => p.fecha <= filtro.fechaHasta);
        return pedidos;
    },

    addPedido: (pedido) => {
        pedido.id = Math.max(...CRM_DATA.pedidos.map(p => p.id), 0) + 1;
        CRM_DATA.pedidos.push(pedido);
        return pedido;
    },

    updatePedido: (id, data) => {
        const index = CRM_DATA.pedidos.findIndex(p => p.id === id);
        if (index !== -1) {
            CRM_DATA.pedidos[index] = { ...CRM_DATA.pedidos[index], ...data };
            return CRM_DATA.pedidos[index];
        }
        return null;
    },

    deletePedido: (id) => {
        const index = CRM_DATA.pedidos.findIndex(p => p.id === id);
        if (index !== -1) {
            CRM_DATA.pedidos.splice(index, 1);
            return true;
        }
        return false;
    },

    getFinanzas: () => CRM_DATA.finanzas,

    getSucursal: (id) => CRM_DATA.sucursales.find(s => s.id === id),
    getSucursales: () => CRM_DATA.sucursales,

    deleteCliente: (id) => {
        const index = CRM_DATA.clientes.findIndex(c => c.id === id);
        if (index !== -1) {
            CRM_DATA.clientes.splice(index, 1);
            return true;
        }
        return false;
    },

    deleteReserva: (id) => {
        const index = CRM_DATA.reservas.findIndex(r => r.id === id);
        if (index !== -1) {
            CRM_DATA.reservas.splice(index, 1);
            return true;
        }
        return false;
    },

    addSucursal: (sucursal) => {
        sucursal.id = sucursal.id || 'sucursal_' + Date.now();
        CRM_DATA.sucursales.push(sucursal);
        // Initialize mesas array for new sucursal
        CRM_DATA.mesas[sucursal.id] = [];
        return sucursal;
    },

    updateSucursal: (id, data) => {
        const index = CRM_DATA.sucursales.findIndex(s => s.id === id);
        if (index !== -1) {
            CRM_DATA.sucursales[index] = { ...CRM_DATA.sucursales[index], ...data };
            return CRM_DATA.sucursales[index];
        }
        return null;
    },

    deleteSucursal: (id) => {
        const index = CRM_DATA.sucursales.findIndex(s => s.id === id);
        if (index !== -1) {
            CRM_DATA.sucursales.splice(index, 1);
            delete CRM_DATA.mesas[id];
            return true;
        }
        return false;
    },

    updateInventario: (id, data) => {
        const index = CRM_DATA.inventario.findIndex(i => i.id === id);
        if (index !== -1) {
            CRM_DATA.inventario[index] = { ...CRM_DATA.inventario[index], ...data };
            return CRM_DATA.inventario[index];
        }
        return null;
    },
};

// Exponer el almacén de datos a los módulos desacoplados cargados como scripts clásicos.
// Las declaraciones top-level con `const` no se añaden automáticamente a `window`.
window.CRM_DATA = CRM_DATA;
window.DataStore = DataStore;
