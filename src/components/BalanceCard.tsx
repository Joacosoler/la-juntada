type BalanceCardProps = {
  titulo: string;
  monto: number;
};

function BalanceCard({ titulo, monto }: BalanceCardProps) {
  return (
    <div>
      <h2>{titulo}</h2>
      <p>${monto.toLocaleString('es-AR')}</p>
    </div>
  );
}

export default BalanceCard;