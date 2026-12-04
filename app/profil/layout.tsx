import { Anton, Lora, Poppins } from 'next/font/google'

// Font presentasi Save Subak (#s10): Anton (judul), Lora (cerita), Poppins (teks)
const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--f-anton', display: 'swap' })
const lora = Lora({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-lora', display: 'swap' })
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-pop', display: 'swap' })

export default function ProfilLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${anton.variable} ${lora.variable} ${poppins.variable}`}>{children}</div>
}
