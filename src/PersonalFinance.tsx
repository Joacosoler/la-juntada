import { useState, useEffect } from 'react';
import BalanceCard from './components/BalanceCard';
import ExchangeRate from './components/ExchangeRate';
import ExpenseChart from './components/ExpenseChart';
import './App.css';

type Movimiento = {
  id: string;
  tipo: 'Ingreso' | 'Gasto';
  descripcion: string;
  categoria: string;
  monto: number;
  fecha: string;
};

function App() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>(() => {
    try {
      const datos = JSON.parse(
        localStorage.getItem('billetera-ar') || '[]'
      );
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  });

  const [tipo, setTipo] = useState<'Ingreso' | 'Gasto'>('Gasto');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('Alimentación');
  const [monto, setMonto] = useState('');
  const [editandoId, setEditandoId] =
    useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('billetera-ar', JSON.stringify(movimientos));
  }, [movimientos]);

  const ingresos = movimientos
    .filter(m => m.tipo === 'Ingreso')
    .reduce((total, m) => total + m.monto, 0);

  const gastos = movimientos
    .filter(m => m.tipo === 'Gasto')
    .reduce((total, m) => total + m.monto, 0);

  const categorias = tipo === 'Ingreso'
    ? ['Sueldo', 'Freelance', 'Otros ingresos']
    : ['Alimentación', 'Vivienda', 'Transporte',
      'Servicios', 'Salud', 'Entretenimiento', 'Otros'];

  function registrarMovimiento() {
    const importe = Number(monto);

    if (!descripcion.trim() ||
      !Number.isSafeInteger(importe) || importe <= 0) {
      alert('Completá la descripción y un importe válido');
      return;
    }

    const datos = {
      tipo,
      descripcion: descripcion.trim(),
      categoria,
      monto: importe
    };

    if (editandoId) {
      setMovimientos(prev =>
        prev.map(m =>
          m.id === editandoId ? { ...m, ...datos } : m
        )
      );
    } else {
      setMovimientos(prev => [
        {
          ...datos,
          id: crypto.randomUUID(),
          fecha: new Date().toLocaleDateString('es-AR')
        },
        ...prev
      ]);
    }

    cancelarEdicion();
  }

  function editarMovimiento(m: Movimiento) {
    setEditandoId(m.id);
    setTipo(m.tipo);
    setDescripcion(m.descripcion);
    setCategoria(m.categoria);
    setMonto(String(m.monto));

    document.getElementById('formulario-movimiento')
      ?.scrollIntoView({ behavior: 'smooth' });
  }
  function cancelarEdicion() {
    setEditandoId(null);
    setDescripcion('');
    setMonto('');
  }

  function eliminarMovimiento(id: string) {
    if (window.confirm('¿Eliminar este movimiento?')) {
      setMovimientos(prev =>
        prev.filter(m => m.id !== id)
      );

      if (editandoId === id) {
        cancelarEdicion();
      }
    }
  }

  return (
    <main className="dashboard">
      <header className="header">
        <h1>Mi Billetera AR 🇦🇷</h1>
        <p>Administrá tus finanzas personales</p>
      </header>

      <ExchangeRate />

      <h2>Resumen financiero</h2>

      <section className="cards">
        <BalanceCard titulo="Balance" monto={ingresos - gastos} />
        <BalanceCard titulo="Ingresos" monto={ingresos} />
        <BalanceCard titulo="Gastos" monto={gastos} />
      </section>

      <section className="panel" id="formulario-movimiento">
        <h2>
          {editandoId ? 'Editar movimiento' : 'Nuevo movimiento'}
        </h2>

        <form className="formulario" onSubmit={e => {
          e.preventDefault();
          registrarMovimiento();
        }}>
          <label>
            Tipo
            <select
              aria-label="Tipo"
              value={tipo}
              onChange={e => {
                const valor = e.target.value as 'Ingreso' | 'Gasto';
                setTipo(valor);
                setCategoria(valor === 'Ingreso' ? 'Sueldo' : 'Alimentación');
              }}>
              <option>Gasto</option>
              <option>Ingreso</option>
            </select>
          </label>

          <label>
            Descripción
            <input
              placeholder="Ej: Supermercado"
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              required
            />
          </label>

          <label>
            Categoría
            <select
              aria-label="Categoría"
              value={categoria}
              onChange={e => setCategoria(e.target.value)}>
              {categorias.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>

          <label>
            Monto en ARS
            <input
              type="number"
              min="1"
              step="1"
              placeholder="Ej: 25000"
              value={monto}
              onChange={e => setMonto(e.target.value)}
              required
            />
          </label>

          <button type="submit">
            {editandoId ? 'Guardar cambios' : 'Registrar movimiento'}
          </button>

          {editandoId && (
            <button type="button" onClick={cancelarEdicion}>
              Cancelar
            </button>
          )}
        </form>
      </section>

      <ExpenseChart movimientos={movimientos} />

      <section className="panel">
        <h2>Historial de movimientos</h2>

        {movimientos.length === 0 ? (
          <p>Todavía no hay movimientos registrados.</p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Descripción</th>
                  <th>Categoría</th>
                  <th>Tipo</th>
                  <th>Monto</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {movimientos.map(m => (
                  <tr key={m.id}>
                    <td>{m.fecha}</td>
                    <td>{m.descripcion}</td>
                    <td>{m.categoria}</td>
                    <td>{m.tipo}</td>
                    <td className={m.tipo === 'Ingreso' ? 'positivo' : 'negativo'}>
                      {m.tipo === 'Ingreso' ? '+' : '-'}
                      ${m.monto.toLocaleString('es-AR')}
                    </td>
                    <td className="acciones-tabla">
                      <button onClick={() => editarMovimiento(m)}>
                        Editar
                      </button>

                      <button
                        className="btn-eliminar"
                        onClick={() => eliminarMovimiento(m.id)}
                      >
                        Eliminar
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;