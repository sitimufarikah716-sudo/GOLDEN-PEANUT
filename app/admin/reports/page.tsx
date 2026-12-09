export default function Reports() {
  return (
    <form action="/api/admin/report" className="card max-w-md space-y-3">
      <h1 className="text-xl font-bold">Laporan penjualan</h1>
      <label className="block">Dari <input type="date" name="from" className="input" /></label>
      <label className="block">Sampai <input type="date" name="to" className="input" /></label>
      <button className="btn-gold">Unduh CSV (bisa dibuka di Excel)</button>
    </form>
  );
}
