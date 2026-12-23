import {
    useState,
    useEffect,
    useRef,
    useCallback,
    type PointerEvent
} from 'react';

import {
    Wine,
    Users,
    UserPlus,
    Plus,
    ArrowRight,
    Receipt,
    History
} from 'lucide-react';

import ExchangeRate from './ExchangeRate.tsx';

import {
    obtenerIntegrantes,
    obtenerGastos,
    crearIntegrante,
    crearGasto,
    type Integrante
} from '../services/gruposApi';


type Gasto = {
    id: string;
    descripcion: string;
    monto: number;
    pagador: string;
    integrantes: string[];
};

type Grupo = {
    personas: string[];
    gastos: Gasto[];
};

type Transferencia = {
    de: string;
    para: string;
    monto: number;
};

function GroupExpenses() {
    const grupoId = 1;
    const esDemo = import.meta.env.PROD;
    const [nombreGrupo, setNombreGrupo] =
        useState('Asado del domingo');
    const [grupo, setGrupo] = useState<Grupo>({
        personas: [],
        gastos: []
    });

    const [integrantesApi, setIntegrantesApi] =
        useState<Integrante[]>([]);

    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState('');
    const [guardando, setGuardando] = useState(false);

    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [monto, setMonto] = useState('');
    const [pagador, setPagador] = useState('');

    const modalGastoRef = useRef<HTMLDialogElement>(null);
    const modalPersonaRef = useRef<HTMLDialogElement>(null);

    const { personas, gastos } = grupo;
    const inicioArrastre = useRef<number | null>(null);

    const pagadorActual = personas.includes(pagador)
        ? pagador
        : personas[0] || '';

    const cargarGrupo = useCallback(async () => {
        setCargando(true);
        setErrorCarga('');

        try {
            const [integrantes, gastosApi] = await Promise.all([
                obtenerIntegrantes(grupoId),
                obtenerGastos(grupoId)
            ]);

            setIntegrantesApi(integrantes);

            setGrupo({
                personas: integrantes.map(i => i.nombre),
                gastos: gastosApi.map(g => ({
                    ...g,
                    id: String(g.id)
                }))
            });

        } catch (error) {
            setErrorCarga('No se pudo cargar el grupo');
            console.error(error);

        } finally {
            setCargando(false);
        }

    }, [grupoId]);

    useEffect(() => {
        void cargarGrupo();
    }, [cargarGrupo]);
    function iniciarArrastre(e: PointerEvent<HTMLDivElement>) {
        inicioArrastre.current = e.clientY;

        e.currentTarget.setPointerCapture(e.pointerId);
    }

    function moverArrastre(e: PointerEvent<HTMLDivElement>) {
        if (inicioArrastre.current === null) return;

        const distancia = Math.max(
            0,
            e.clientY - inicioArrastre.current
        );

        const modal = e.currentTarget.closest('dialog');

        if (modal) {
            modal.style.transform = `translateY(${distancia}px)`;
        }
    }

    function finalizarArrastre(e: PointerEvent<HTMLDivElement>) {
        if (inicioArrastre.current === null) return;

        const distancia = e.clientY - inicioArrastre.current;
        const modal = e.currentTarget.closest('dialog');

        if (modal) {
            modal.style.transform = '';

            if (distancia > 80) {
                modal.close();
            }
        }

        inicioArrastre.current = null;
    }

    function reiniciarDemo() {
        if (!esDemo || cargando || guardando) return;

        const nuevoNombre = window.prompt(
            '¿Cómo se llama tu nueva juntada?',
            'Nueva juntada'
        );

        if (!nuevoNombre?.trim()) return;

        setNombreGrupo(nuevoNombre.trim());

        setGrupo({
            personas: [],
            gastos: []
        });

        setIntegrantesApi([]);
        setNombre('');
        setDescripcion('');
        setMonto('');
        setPagador('');
    }

    async function agregarPersona() {
        if (guardando || cargando || errorCarga) return;

        const persona = nombre.trim();

        if (!persona || persona.length > 100) return;

        if (esDemo) {
            if (personas.some(p =>
                p.toLowerCase() === persona.toLowerCase()
            )) {
                alert('La persona ya existe');
                return;
            }

            setIntegrantesApi(prev => [
                ...prev,
                {
                    id: Math.max(0, ...prev.map(i => i.id)) + 1,
                    grupo_id: grupoId,
                    nombre: persona
                }
            ]);

            setGrupo(prev => ({
                ...prev,
                personas: [...prev.personas, persona]
            }));

            setNombre('');
            modalPersonaRef.current?.close();
            return;
        }

        setGuardando(true);

        try {
            await crearIntegrante(grupoId, persona);

            setNombre('');
            modalPersonaRef.current?.close();

            await cargarGrupo();

        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : 'Error al agregar integrante'
            );

        } finally {
            setGuardando(false);
        }
    }


    async function registrarGasto() {
        if (guardando || cargando || errorCarga) return;

        const importe = Number(monto);

        const pagadorEncontrado = integrantesApi.find(
            i => i.nombre === pagadorActual
        );

        if (
            !descripcion.trim() ||
            descripcion.trim().length > 200 ||
            !Number.isSafeInteger(importe) ||
            importe <= 0 ||
            importe > 2147483647 ||
            integrantesApi.length < 2 ||
            !pagadorEncontrado
        ) {
            alert('Completá los datos correctamente');
            return;
        }

        if (esDemo) {
            setGrupo(prev => ({
                ...prev,
                gastos: [
                    {
                        id: crypto.randomUUID(),
                        descripcion: descripcion.trim(),
                        monto: importe,
                        pagador: pagadorActual,
                        integrantes: [...personas]
                    },
                    ...prev.gastos
                ]
            }));

            setDescripcion('');
            setMonto('');
            modalGastoRef.current?.close();
            return;
        }

        setGuardando(true);

        try {
            await crearGasto(grupoId, {
                descripcion: descripcion.trim(),
                monto: importe,
                pagadorId: pagadorEncontrado.id,
                integrantesIds: integrantesApi.map(i => i.id)
            });

            setDescripcion('');
            setMonto('');
            modalGastoRef.current?.close();

            await cargarGrupo();

        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : 'Error al registrar gasto'
            );

        } finally {
            setGuardando(false);
        }
    }
    const total = gastos.reduce(
        (suma, gasto) => suma + gasto.monto, 0
    );

    const balances = new Map(
        personas.map(p => [p, 0])
    );

    gastos.forEach(gasto => {
        const cuota = Math.floor(
            gasto.monto / gasto.integrantes.length
        );

        const resto =
            gasto.monto % gasto.integrantes.length;

        balances.set(
            gasto.pagador,
            (balances.get(gasto.pagador) || 0) + gasto.monto
        );

        gasto.integrantes.forEach((persona, index) => {
            const parte = cuota + (index < resto ? 1 : 0);

            balances.set(
                persona,
                (balances.get(persona) || 0) - parte
            );
        });
    });

    const deudores = Array.from(balances.entries())
        .filter(([, saldo]) => saldo < 0)
        .map(([persona, saldo]) => ({
            persona,
            saldo: -saldo
        }));

    const acreedores = Array.from(balances.entries())
        .filter(([, saldo]) => saldo > 0)
        .map(([persona, saldo]) => ({
            persona,
            saldo
        }));

    const transferencias: Transferencia[] = [];

    let i = 0;
    let j = 0;

    while (i < deudores.length && j < acreedores.length) {
        const pago = Math.min(
            deudores[i].saldo,
            acreedores[j].saldo
        );

        transferencias.push({
            de: deudores[i].persona,
            para: acreedores[j].persona,
            monto: pago
        });

        deudores[i].saldo -= pago;
        acreedores[j].saldo -= pago;

        if (deudores[i].saldo === 0) i++;
        if (acreedores[j].saldo === 0) j++;
    }

    return (
        <main className="dashboard group-dashboard">
            {esDemo && (
                <div className="aviso-demo">
                    Demo interactiva · Datos ficticios

                    <small>
                        Los cambios son temporales.
                    </small>

                    <button
                        onClick={reiniciarDemo}
                        disabled={cargando || guardando}
                        className="boton-secundario"
                    >
                        Empezar de cero
                    </button>
                </div>
            )}

            <h1>{nombreGrupo}</h1>
            <div className="cotizacion-superior">
                <ExchangeRate />
            </div>

            <section className="grupo-hero">
                <div className="hero-titulo">
                    <span>Total de gastos del grupo</span>
                    <Wine size={28} />
                </div>

                <strong>
                    ${total.toLocaleString('es-AR')}
                </strong>

                <div className="hero-detalle">
                    <Users size={18} />
                    <span>{personas.length} integrantes</span>
                    <span>·</span>
                    <span>{gastos.length} gastos</span>
                </div>
                <button
                    className="hero-boton"
                    onClick={() => modalGastoRef.current?.showModal()}
                >
                    <Plus size={20} />
                    Nuevo gasto
                </button>

            </section>

            <dialog
                ref={modalGastoRef}
                className="modal-gasto"
                aria-labelledby="titulo-modal"
            >
                <div
                    className="modal-arrastre"
                    onPointerDown={iniciarArrastre}
                    onPointerMove={moverArrastre}
                    onPointerUp={finalizarArrastre}
                    onPointerCancel={e => {
                        const modal = e.currentTarget.closest('dialog');

                        if (modal) {
                            modal.style.transform = '';
                        }

                        inicioArrastre.current = null;
                    }}
                />
                <div className="modal-header">
                    <h2 id="titulo-modal">Nuevo gasto</h2>

                    <button
                        className="cerrar-modal"
                        aria-label="Cerrar modal"
                        onClick={() => modalGastoRef.current?.close()}
                    >
                        ×
                    </button>
                </div>

                <div className="formulario">
                    <label>
                        Descripción
                        <input
                            placeholder="Ej: Asado del domingo"
                            value={descripcion}
                            onChange={e => setDescripcion(e.target.value)}
                        />
                    </label>

                    <label>
                        Monto en ARS
                        <input
                            type="number"
                            min="1"
                            placeholder="Ej: 25000"
                            value={monto}
                            onChange={e => setMonto(e.target.value)}
                        />
                    </label>

                    <label>
                        ¿Quién pagó?
                        <select
                            aria-label="Quién pagó"
                            value={pagadorActual}
                            onChange={e => setPagador(e.target.value)}
                        >
                            {personas.map(persona => (
                                <option key={persona}>
                                    {persona}
                                </option>
                            ))}
                        </select>
                    </label>

                    <button
                        className="boton-icono"
                        onClick={registrarGasto}
                    >
                        <Plus size={20} />
                        Registrar gasto
                    </button>
                </div>
            </dialog>

            <section className="panel">
                <h2 className="titulo-icono">
                    <Users size={21} />
                    Integrantes del grupo
                </h2>

                <div className="integrantes">
                    {personas.map((persona, indice) => (
                        <div className="integrante" key={persona}>
                            <div className={`avatar avatar-${indice % 4}`}>
                                {persona.slice(0, 2).toUpperCase()}
                            </div>

                            <span>{persona}</span>
                        </div>
                    ))}
                </div>

                <button
                    className="boton-icono boton-secundario"
                    onClick={() => modalPersonaRef.current?.showModal()}
                >
                    <UserPlus size={18} />
                    Agregar persona
                </button>
            </section>

            <dialog
                ref={modalPersonaRef}
                className="modal-gasto"
                aria-labelledby="titulo-persona"
            >
                <div
                    className="modal-arrastre"
                    onPointerDown={iniciarArrastre}
                    onPointerMove={moverArrastre}
                    onPointerUp={finalizarArrastre}
                    onPointerCancel={e => {
                        const modal = e.currentTarget.closest('dialog');

                        if (modal) {
                            modal.style.transform = '';
                        }

                        inicioArrastre.current = null;
                    }}
                />
                <div className="modal-header">
                    <h2 id="titulo-persona">Nuevo integrante</h2>

                    <button
                        className="cerrar-modal"
                        aria-label="Cerrar modal"
                        onClick={() => modalPersonaRef.current?.close()}
                    >
                        ×
                    </button>
                </div>

                <div className="formulario">
                    <label>
                        Nombre del amigo
                        <input
                            placeholder="Ej: Martín"
                            value={nombre}
                            onChange={e => setNombre(e.target.value)}
                        />
                    </label>

                    <button
                        className="boton-icono"
                        onClick={agregarPersona}
                    >
                        <UserPlus size={18} />
                        Agregar al grupo
                    </button>
                </div>
            </dialog>

            <section className="panel">
                <h2>Balance de integrantes</h2>

                {personas.map((persona, indice) => {
                    const balance = balances.get(persona) || 0;

                    return (
                        <div className="balance-fila" key={persona}>

                            <div
                                className={`avatar avatar-${indice % 4}`}
                            >
                                {persona.slice(0, 2).toUpperCase()}
                            </div>

                            <div className="balance-info">
                                <strong>{persona}</strong>

                                <small>
                                    {balance > 0
                                        ? 'Le deben'
                                        : balance < 0
                                            ? 'Debe pagar'
                                            : 'Sin deuda'}
                                </small>
                            </div>

                            <strong
                                className={
                                    balance < 0 ? 'negativo'
                                        : balance > 0 ? 'positivo'
                                            : 'balance-neutro'
                                }
                            >
                                {balance > 0 ? '+' : balance < 0 ? '-' : ''}
                                ${Math.abs(balance).toLocaleString('es-AR')}
                            </strong>

                        </div>
                    );
                })}
            </section>

            <section className="panel">
                <h2>¿Quién le paga a quién?</h2>

                {transferencias.length === 0 ? (
                    <p>Todo al día. No hay deudas pendientes.</p>
                ) : (
                    transferencias.map((t, indice) => (
                        <div className="transferencia" key={indice}>
                            <span>{t.de}</span>
                            <ArrowRight size={18} />
                            <span>{t.para}</span>
                            <strong>
                                ${t.monto.toLocaleString('es-AR')}
                            </strong>
                        </div>
                    ))
                )}
            </section>

            <section className="panel">
                <h2 className="titulo-icono">
                    <History size={21} />
                    Historial de gastos
                </h2>

                {gastos.length === 0 && (
                    <p>Todavía no hay gastos registrados.</p>
                )}

                {gastos.map(gasto => (
                    <div className="balance-fila" key={gasto.id}>

                        <div className="icono-gasto">
                            <Receipt size={22} />
                        </div>

                        <div className="balance-info">
                            <strong>{gasto.descripcion}</strong>
                            <small>Pagó {gasto.pagador}</small>
                        </div>

                        <strong>
                            ${gasto.monto.toLocaleString('es-AR')}
                        </strong>

                    </div>
                ))}
            </section>

        </main>
    );
}

export default GroupExpenses;