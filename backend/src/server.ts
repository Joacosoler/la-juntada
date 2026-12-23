import express from 'express';
import { pool } from './db';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swagger';
import path from 'node:path';


const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json());
app.use('/api', (req, res, next) => {
    if (
        process.env.NODE_ENV === 'production' &&
        !['GET', 'HEAD', 'OPTIONS'].includes(req.method)
    ) {
        return res.status(403).json({
            mensaje: 'Demo pública de solo lectura'
        });
    }

    next();
});
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        mensaje: 'Backend de La Juntada funcionando'
    });
});

app.get('/api/grupos', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM grupos ORDER BY id'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar los grupos'
        });
    }
});


app.get('/api/grupos/:id/integrantes', async (req, res) => {
    try {
        const grupoId = Number(req.params.id);

        if (!Number.isSafeInteger(grupoId) || grupoId <= 0) {
            return res.status(400).json({
                mensaje: 'ID de grupo inválido'
            });
        }

        const resultado = await pool.query(
            'SELECT * FROM integrantes WHERE grupo_id = $1 ORDER BY id',
            [grupoId]
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar integrantes'
        });
    }
});

app.post('/api/grupos/:id/integrantes', async (req, res) => {
    try {
        const grupoId = Number(req.params.id);
        const nombre = req.body?.nombre;

        if (
            !Number.isSafeInteger(grupoId) ||
            grupoId <= 0 ||
            typeof nombre !== 'string' ||
            !nombre.trim() ||
            nombre.trim().length > 100
        ) {
            return res.status(400).json({
                mensaje: 'Datos inválidos'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO integrantes (grupo_id, nombre)
             VALUES ($1, $2)
             RETURNING *`,
            [grupoId, nombre.trim()]
        );

        res.status(201).json(resultado.rows[0]);

    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error) {
            if (error.code === '23505') {
                return res.status(409).json({
                    mensaje: 'La persona ya existe'
                });
            }

            if (error.code === '23503') {
                return res.status(404).json({
                    mensaje: 'El grupo no existe'
                });
            }
        }

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al registrar integrante'
        });
    }
});


app.get('/api/grupos/:id/gastos', async (req, res) => {
    try {
        const grupoId = Number(req.params.id);

        if (!Number.isSafeInteger(grupoId) || grupoId <= 0) {
            return res.status(400).json({
                mensaje: 'ID de grupo inválido'
            });
        }

        const resultado = await pool.query(
            `SELECT
                g.id,
                g.descripcion,
                g.monto,
                i.nombre AS pagador,
                g.fecha,
                ARRAY(
                    SELECT participante.nombre
                    FROM gasto_integrantes gi
                    INNER JOIN integrantes participante
                        ON participante.id = gi.integrante_id
                    WHERE gi.gasto_id = g.id
                    ORDER BY participante.id
                ) AS integrantes
             FROM gastos g
             INNER JOIN integrantes i
                ON i.id = g.pagador_id
             WHERE g.grupo_id = $1
             ORDER BY g.id DESC`,
            [grupoId]
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar gastos'
        });
    }
});

app.post('/api/grupos/:id/gastos', async (req, res) => {
    const grupoId = Number(req.params.id);

    const {
        descripcion,
        monto,
        pagadorId,
        integrantesIds
    } = req.body ?? {};

    if (
        !Number.isInteger(grupoId) || grupoId <= 0 ||
        typeof descripcion !== 'string' ||
        !descripcion.trim() ||
        descripcion.trim().length > 200 ||
        !Number.isInteger(monto) || monto <= 0 ||
        monto > 2147483647 ||
        !Number.isInteger(pagadorId) ||
        !Array.isArray(integrantesIds) ||
        integrantesIds.length < 2 ||
        !integrantesIds.every(id =>
            Number.isInteger(id) && id > 0
        ) ||
        new Set(integrantesIds).size !== integrantesIds.length ||
        !integrantesIds.includes(pagadorId)
    ) {
        return res.status(400).json({
            mensaje: 'Datos inválidos'
        });
    }

    try {
        const cliente = await pool.connect();

        try {
            await cliente.query('BEGIN');

            const resultado = await cliente.query(
                `INSERT INTO gastos
                 (grupo_id, pagador_id, descripcion, monto)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [grupoId, pagadorId, descripcion.trim(), monto]
            );

            const gasto = resultado.rows[0];

            for (const integranteId of integrantesIds) {
                await cliente.query(
                    `INSERT INTO gasto_integrantes
                     (grupo_id, gasto_id, integrante_id)
                     VALUES ($1, $2, $3)`,
                    [grupoId, gasto.id, integranteId]
                );
            }

            await cliente.query('COMMIT');

            res.status(201).json(gasto);

        } catch (error) {
            await cliente.query('ROLLBACK');
            throw error;

        } finally {
            cliente.release();
        }

    } catch (error) {
        console.error(error);

        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === '23503'
        ) {
            return res.status(400).json({
                mensaje: 'Grupo o integrantes inválidos'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar gasto'
        });
    }
});



if (process.env.NODE_ENV === 'production') {
    app.use(
        express.static(
            path.resolve(process.cwd(), '../dist')
        )
    );
}

const HOST = process.env.NODE_ENV === 'production'
    ? '0.0.0.0'
    : '127.0.0.1';

const servidor = app.listen(PORT, HOST);

servidor.on('listening', () => {
    console.log(`Servidor iniciado en http://127.0.0.1:${PORT}`);
});

servidor.on('error', error => {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
});