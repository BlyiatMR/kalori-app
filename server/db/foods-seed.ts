export interface SeedFoodItem {
  nama: string
  kaloriPerPorsi: number
  porsiLabel: string
  proteinG: number
  karboG: number
  lemakG: number
}

/**
 * Katalog awal 48 makanan umum Indonesia.
 * Seluruh nilai adalah perkiraan per porsi rumah tangga/warung umum.
 */
export const INDONESIAN_FOODS_SEED: SeedFoodItem[] = [
  { nama: 'Nasi putih', kaloriPerPorsi: 204, porsiLabel: '1 piring sedang (150 g)', proteinG: 4.2, karboG: 44.5, lemakG: 0.4 },
  { nama: 'Nasi merah', kaloriPerPorsi: 185, porsiLabel: '1 piring sedang (150 g)', proteinG: 4.5, karboG: 39.0, lemakG: 1.5 },
  { nama: 'Nasi goreng kampung', kaloriPerPorsi: 450, porsiLabel: '1 porsi (250 g)', proteinG: 12.0, karboG: 58.0, lemakG: 18.0 },
  { nama: 'Nasi uduk', kaloriPerPorsi: 360, porsiLabel: '1 porsi (200 g)', proteinG: 7.5, karboG: 52.0, lemakG: 13.0 },
  { nama: 'Nasi padang rendang', kaloriPerPorsi: 680, porsiLabel: '1 bungkus standar', proteinG: 28.0, karboG: 64.0, lemakG: 32.0 },
  { nama: 'Bubur ayam', kaloriPerPorsi: 372, porsiLabel: '1 mangkuk', proteinG: 18.0, karboG: 46.0, lemakG: 12.0 },
  { nama: 'Lontong sayur', kaloriPerPorsi: 357, porsiLabel: '1 mangkuk', proteinG: 9.0, karboG: 48.0, lemakG: 14.0 },
  { nama: 'Ketoprak', kaloriPerPorsi: 402, porsiLabel: '1 piring', proteinG: 13.0, karboG: 52.0, lemakG: 16.0 },
  { nama: 'Gado-gado', kaloriPerPorsi: 410, porsiLabel: '1 piring', proteinG: 16.0, karboG: 36.0, lemakG: 23.0 },
  { nama: 'Soto ayam', kaloriPerPorsi: 312, porsiLabel: '1 mangkuk', proteinG: 21.0, karboG: 28.0, lemakG: 12.0 },
  { nama: 'Soto betawi', kaloriPerPorsi: 445, porsiLabel: '1 mangkuk', proteinG: 23.0, karboG: 24.0, lemakG: 28.0 },
  { nama: 'Bakso sapi', kaloriPerPorsi: 325, porsiLabel: '1 mangkuk (5 butir + mie)', proteinG: 17.0, karboG: 34.0, lemakG: 13.0 },
  { nama: 'Mie ayam', kaloriPerPorsi: 421, porsiLabel: '1 mangkuk', proteinG: 18.0, karboG: 54.0, lemakG: 15.0 },
  { nama: 'Mie goreng instan', kaloriPerPorsi: 380, porsiLabel: '1 bungkus (85 g)', proteinG: 8.0, karboG: 54.0, lemakG: 14.0 },
  { nama: 'Ayam geprek', kaloriPerPorsi: 390, porsiLabel: '1 potong + sambal', proteinG: 26.0, karboG: 18.0, lemakG: 24.0 },
  { nama: 'Ayam bakar dada', kaloriPerPorsi: 245, porsiLabel: '1 potong (120 g)', proteinG: 31.0, karboG: 6.0, lemakG: 10.0 },
  { nama: 'Ayam goreng paha', kaloriPerPorsi: 265, porsiLabel: '1 potong (110 g)', proteinG: 22.0, karboG: 5.0, lemakG: 17.0 },
  { nama: 'Rendang daging sapi', kaloriPerPorsi: 290, porsiLabel: '1 potong sedang (85 g)', proteinG: 19.0, karboG: 4.0, lemakG: 22.0 },
  { nama: 'Sate ayam bumbu kacang', kaloriPerPorsi: 340, porsiLabel: '10 tusuk', proteinG: 28.0, karboG: 14.0, lemakG: 19.0 },
  { nama: 'Ikan kembung goreng', kaloriPerPorsi: 210, porsiLabel: '1 ekor (100 g)', proteinG: 21.0, karboG: 2.0, lemakG: 13.0 },
  { nama: 'Lele goreng', kaloriPerPorsi: 230, porsiLabel: '1 ekor sedang', proteinG: 19.0, karboG: 4.0, lemakG: 15.0 },
  { nama: 'Telur dadar', kaloriPerPorsi: 154, porsiLabel: '1 butir digoreng', proteinG: 7.2, karboG: 1.2, lemakG: 13.2 },
  { nama: 'Telur rebus', kaloriPerPorsi: 78, porsiLabel: '1 butir', proteinG: 6.3, karboG: 0.6, lemakG: 5.3 },
  { nama: 'Telur ceplok', kaloriPerPorsi: 120, porsiLabel: '1 butir', proteinG: 6.3, karboG: 0.6, lemakG: 10.0 },
  { nama: 'Tempe goreng', kaloriPerPorsi: 118, porsiLabel: '2 potong (50 g)', proteinG: 8.5, karboG: 6.5, lemakG: 6.8 },
  { nama: 'Tempe bacem', kaloriPerPorsi: 135, porsiLabel: '2 potong (60 g)', proteinG: 8.0, karboG: 12.0, lemakG: 6.0 },
  { nama: 'Tahu putih kukus', kaloriPerPorsi: 76, porsiLabel: '2 potong (100 g)', proteinG: 8.1, karboG: 1.9, lemakG: 4.2 },
  { nama: 'Tahu goreng', kaloriPerPorsi: 115, porsiLabel: '2 potong (80 g)', proteinG: 7.5, karboG: 3.0, lemakG: 8.2 },
  { nama: 'Sayur sop ayam', kaloriPerPorsi: 130, porsiLabel: '1 mangkuk', proteinG: 8.0, karboG: 14.0, lemakG: 4.5 },
  { nama: 'Sayur asem', kaloriPerPorsi: 95, porsiLabel: '1 mangkuk', proteinG: 3.5, karboG: 16.0, lemakG: 2.0 },
  { nama: 'Tumis kangkung', kaloriPerPorsi: 110, porsiLabel: '1 piring kecil', proteinG: 3.2, karboG: 7.5, lemakG: 7.5 },
  { nama: 'Capcay kuah', kaloriPerPorsi: 165, porsiLabel: '1 mangkuk', proteinG: 9.0, karboG: 16.0, lemakG: 7.0 },
  { nama: 'Pecel sayur bumbu kacang', kaloriPerPorsi: 280, porsiLabel: '1 piring', proteinG: 11.0, karboG: 26.0, lemakG: 15.0 },
  { nama: 'Oatmeal polos', kaloriPerPorsi: 150, porsiLabel: '1 mangkuk (40 g kering)', proteinG: 5.0, karboG: 27.0, lemakG: 3.0 },
  { nama: 'Roti tawar gandum', kaloriPerPorsi: 138, porsiLabel: '2 lembar', proteinG: 5.5, karboG: 25.0, lemakG: 2.0 },
  { nama: 'Pisang cavendish', kaloriPerPorsi: 105, porsiLabel: '1 buah sedang', proteinG: 1.3, karboG: 27.0, lemakG: 0.4 },
  { nama: 'Pepaya potong', kaloriPerPorsi: 62, porsiLabel: '1 mangkuk (150 g)', proteinG: 0.7, karboG: 16.0, lemakG: 0.2 },
  { nama: 'Apel merah', kaloriPerPorsi: 95, porsiLabel: '1 buah sedang', proteinG: 0.5, karboG: 25.0, lemakG: 0.3 },
  { nama: 'Bakwan goreng', kaloriPerPorsi: 137, porsiLabel: '1 buah', proteinG: 2.4, karboG: 14.0, lemakG: 8.0 },
  { nama: 'Risoles mayo', kaloriPerPorsi: 195, porsiLabel: '1 buah', proteinG: 5.0, karboG: 18.0, lemakG: 11.5 },
  { nama: 'Martabak manis coklat kacang', kaloriPerPorsi: 285, porsiLabel: '1 potong', proteinG: 5.5, karboG: 38.0, lemakG: 12.5 },
  { nama: 'Kerupuk putih', kaloriPerPorsi: 70, porsiLabel: '2 buah sedang', proteinG: 0.6, karboG: 11.0, lemakG: 2.5 },
  { nama: 'Es teh manis', kaloriPerPorsi: 90, porsiLabel: '1 gelas (250 ml)', proteinG: 0.0, karboG: 22.0, lemakG: 0.0 },
  { nama: 'Teh tawar hangat', kaloriPerPorsi: 2, porsiLabel: '1 gelas', proteinG: 0.0, karboG: 0.4, lemakG: 0.0 },
  { nama: 'Kopi susu gula aren', kaloriPerPorsi: 175, porsiLabel: '1 gelas (250 ml)', proteinG: 3.5, karboG: 26.0, lemakG: 6.0 },
  { nama: 'Kopi hitam tanpa gula', kaloriPerPorsi: 5, porsiLabel: '1 cangkir', proteinG: 0.3, karboG: 0.8, lemakG: 0.0 },
  { nama: 'Susu UHT full cream', kaloriPerPorsi: 150, porsiLabel: '1 kotak (250 ml)', proteinG: 8.0, karboG: 12.0, lemakG: 8.0 },
  { nama: 'Jus alpukat susu coklat', kaloriPerPorsi: 310, porsiLabel: '1 gelas (300 ml)', proteinG: 4.5, karboG: 34.0, lemakG: 18.0 },
]

