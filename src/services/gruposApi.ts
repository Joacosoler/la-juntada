export type Integrante = {
    id: number;
    grupo_id: number;
    nombre: string;
};

export type GastoApi = {
    id: number;
    descripcion: string;
    monto: number;
    pagador: string;
    fecha: string;
    integrantes: string[];
};

type NuevoGasto = {
    descripcion: string;
    monto: number;
    pagadorId: number;
    integrantesIds: number[];
};

async function solicitar<T>(
    url: string,
    opciones?: RequestInit
): Promise<T> {

    const respuesta = await fetch(url, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            datos.mensaje || 'Error en la solicitud'
        );
    }

    return datos as T;
}

export function obtenerIntegrantes(grupoId: number) {
    return solicitar<Integrante[]>(
        `/api/grupos/${grupoId}/integrantes`
    );
}

export function obtenerGastos(grupoId: number) {
    return solicitar<GastoApi[]>(
        `/api/grupos/${grupoId}/gastos`
    );
}

export function crearIntegrante(
    grupoId: number,
    nombre: string
) {
    return solicitar<Integrante>(
        `/api/grupos/${grupoId}/integrantes`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre })
        }
    );
}

export function crearGasto(
    grupoId: number,
    gasto: NuevoGasto
) {
    return solicitar<unknown>(
        `/api/grupos/${grupoId}/gastos`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gasto)
        }
    );
}