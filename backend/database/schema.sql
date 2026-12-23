BEGIN;

CREATE TABLE grupos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE integrantes (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    grupo_id INTEGER NOT NULL REFERENCES grupos(id),
    nombre VARCHAR(100) NOT NULL,
    UNIQUE (grupo_id, id)
);

CREATE UNIQUE INDEX integrantes_nombre_unico
ON integrantes (grupo_id, LOWER(nombre));

CREATE TABLE gastos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    grupo_id INTEGER NOT NULL REFERENCES grupos(id),
    pagador_id INTEGER NOT NULL,
    descripcion VARCHAR(200) NOT NULL,
    monto INTEGER NOT NULL CHECK (monto > 0),
    fecha TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (grupo_id, id),

    FOREIGN KEY (grupo_id, pagador_id)
        REFERENCES integrantes(grupo_id, id)
);

CREATE TABLE gasto_integrantes (
    grupo_id INTEGER NOT NULL,
    gasto_id INTEGER NOT NULL,
    integrante_id INTEGER NOT NULL,

    PRIMARY KEY (gasto_id, integrante_id),

    FOREIGN KEY (grupo_id, gasto_id)
        REFERENCES gastos(grupo_id, id)
        ON DELETE CASCADE,

    FOREIGN KEY (grupo_id, integrante_id)
        REFERENCES integrantes(grupo_id, id)
);

COMMIT;