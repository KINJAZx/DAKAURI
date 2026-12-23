import Link from "next/link";
import "./(public)/public.css";

export default function NotFound() {
  return (
    <main
      data-dakauri-public
      className="flex min-h-svh flex-col items-center justify-center bg-[#b9ef98] px-5 text-center"
    >
      <img src="/3d/desa-small.webp" width={360} height={300} alt="" className="w-72 max-w-full" />
      <p className="text-6xl font-semibold tracking-tight text-canopy">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-canopy">Halaman tidak tersedia</h1>
      <p className="mt-3 max-w-md text-canopy">
        Tautan yang Anda buka tidak ditemukan atau kontennya belum diterbitkan untuk publik.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Kembali ke Beranda
      </Link>
    </main>
  );
}
