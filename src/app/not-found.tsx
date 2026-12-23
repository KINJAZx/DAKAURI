import { poster } from "@/app/posterFont";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import "./(public)/public.css";

export default function NotFound() {
  return (
    <main
      data-dakauri-public
      className={`${poster.variable} flex min-h-svh flex-col items-center justify-center bg-[#b9ef98] px-5 text-center`}
    >
      <BrandLogo className="mb-4 h-20 w-auto" />
      <img src="/3d/desa-small.webp" width={360} height={300} alt="" className="w-72 max-w-full" />
      <p className="poster-type text-7xl text-canopy">404</p>
      <h1 className="mt-3 text-4xl text-canopy">Halaman tidak tersedia</h1>
      <p className="mt-3 max-w-md text-canopy">
        Tautan yang Anda buka tidak ditemukan atau kontennya belum diterbitkan untuk publik.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Kembali ke Beranda
      </Link>
    </main>
  );
}
