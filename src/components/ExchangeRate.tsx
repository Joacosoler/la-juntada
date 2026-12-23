import { useEffect, useState } from 'react';
import { DollarSign } from 'lucide-react';

type Dolar = {
  compra: number;
  venta: number;
  fechaActualizacion: string;
};

function ExchangeRate() {
  const [blue, setBlue] = useState<Dolar | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('https://dolarapi.com/v1/dolares/blue')
      .then(response => {
        if (!response.ok) {
          throw new Error('Error en la API');
        }

        return response.json();
      })
      .then(data => setBlue(data))
      .catch(() => setError(true));
  }, []);

  return (
    <section className="dolar-card">

      <div className="dolar-icono">
        <DollarSign size={24} />
      </div>

      {error ? (
        <small>Cotización no disponible</small>
      ) : !blue ? (
        <small>Cargando cotización...</small>
      ) : (
        <>
          <div className="dolar-item">
            <strong>Dólar blue</strong>
          </div>

          <div className="dolar-item">
            <small>Compra</small>
            <strong>
              ${blue.compra.toLocaleString('es-AR')}
            </strong>
          </div>

          <div className="dolar-item">
            <small>Venta</small>
            <strong>
              ${blue.venta.toLocaleString('es-AR')}
            </strong>
          </div>
        </>
      )}

    </section>
  );
}

export default ExchangeRate;