'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  BookMarked,
  Plus,
  Trash2,
  Pencil,
  Copy,
  Check,
  Undo2,
  Redo2,
  RotateCcw,
  Search,
  X,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

type ResearchMethod = 'Kualitatif' | 'Kuantitatif';
type ChapterOption = 'Bab 1' | 'Bab 2' | 'Bab 3' | 'Bab 4' | 'Bab 5';

interface PromptTemplate {
  id: number;
  method: ResearchMethod;
  chapter: ChapterOption;
  tag: string;
  category: string;
  desc: string;
  promptText: string;
  isDefault?: boolean;
}

const CHAPTER_OPTIONS: ChapterOption[] = ['Bab 1', 'Bab 2', 'Bab 3', 'Bab 4', 'Bab 5'];

// ============================================================================
// 50 DEFAULT PROMPT KUALITATIF (10 Prompt per Bab: Bab 1 s.d. Bab 5)
// ============================================================================
const DEFAULT_QUALITATIVE_PROMPTS: PromptTemplate[] = [
  // BAB 1 KUALITATIF (10)
  {
    id: 101,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#LatarBelakangKualitatif',
    category: 'Latar Belakang',
    desc: 'Menyusun alur urgensi fenomena sosial/pengalaman',
    promptText:
      'Bantu saya mengevaluasi alur paragraf latar belakang kualitatif berikut agar fenomena, konteks lapangan, dan kesenjangan makna (gap) terlihat jelas tanpa menambah fakta atau sitasi baru:',
    isDefault: true,
  },
  {
    id: 102,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#RumusanMasalahKualitatif',
    category: 'Rumusan Masalah',
    desc: 'Mengubah topik menjadi pertanyaan terbuka (how/why)',
    promptText:
      'Evaluasi draf rumusan masalah kualitatif saya berikut. Apakah sudah bersifat terbuka (mengeksplorasi "bagaimana" atau "mengapa"), tidak mengarah pada pengujian hipotesis kausal, dan fokus pada pengalaman subjek?',
    isDefault: true,
  },
  {
    id: 103,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#TujuanPenelitianKualitatif',
    category: 'Tujuan Penelitian',
    desc: 'Menyelaraskan tujuan dengan pertanyaan penelitian',
    promptText:
      'Periksa keselarasan antara rumusan masalah dan tujuan penelitian kualitatif saya berikut. Sarankan kata kerja operasional kualitatif yang tepat (seperti memahami, mengeksplorasi, mendeskripsikan):',
    isDefault: true,
  },
  {
    id: 104,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#ManfaatTeoritisKualitatif',
    category: 'Manfaat Penelitian',
    desc: 'Merumuskan kontribusi pengembangan konsep/teori',
    promptText:
      'Bantu saya menajamkan draf manfaat teoritis untuk penelitian kualitatif ini agar menonjolkan kontribusi pemahaman kontekstual dan pengayaan konsep, bukan klaim generalisasi statistik:',
    isDefault: true,
  },
  {
    id: 105,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#ManfaatPraktisKualitatif',
    category: 'Manfaat Penelitian',
    desc: 'Memetakan manfaat konkret bagi informan/instansi',
    promptText:
      'Tinjau poin manfaat praktis penelitian kualitatif saya berikut agar spesifik dan relevan bagi pihak-pihak yang terlibat di lapangan (informan, praktisi, maupun pemangku kebijakan):',
    isDefault: true,
  },
  {
    id: 106,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#FokusPenelitian',
    category: 'Batasan Masalah',
    desc: 'Membatasi ruang lingkup fenomena & lokus riset',
    promptText:
      'Periksa batasan/fokus penelitian kualitatif saya berikut. Apakah ruang lingkup subjek, lokasi, dan dimensi pengalaman yang diteliti sudah cukup sempit untuk digali secara mendalam?',
    isDefault: true,
  },
  {
    id: 107,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#DefinisiIstilahKualitatif',
    category: 'Definisi Konsep',
    desc: 'Memperjelas makna istilah kunci secara kontekstual',
    promptText:
      'Bantu saya meninjau definisi konsep kunci pada Bab 1 kualitatif berikut agar bersifat memandu (sensitizing concepts) dan tidak kaku seperti definisi operasional kuantitatif:',
    isDefault: true,
  },
  {
    id: 108,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#UrgensiFenomena',
    category: 'Latar Belakang',
    desc: 'Mengecek kekuatan alasan mengapa studi ini penting',
    promptText:
      'Bertindaklah sebagai reviewer proposal. Identifikasi bagian mana dalam latar belakang kualitatif saya yang masih terlalu umum dan belum menjelaskan mengapa fenomena ini penting diteliti dari sudut pandang informan:',
    isDefault: true,
  },
  {
    id: 109,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#AlasanPilihLokus',
    category: 'Latar Belakang',
    desc: 'Mempertajam alasan pemilihan lokasi penelitian',
    promptText:
      'Evaluasi argumen pemilihan lokasi penelitian saya berikut. Apakah keunikan dan relevansi konteks lokus tersebut sudah terhubung langsung dengan fokus penelitian?',
    isDefault: true,
  },
  {
    id: 110,
    method: 'Kualitatif',
    chapter: 'Bab 1',
    tag: '#SistematikaBab1',
    category: 'Struktur Penulisan',
    desc: 'Cek koherensi antar sub-bab pada Pendahuluan',
    promptText:
      'Bacalah ringkasan poin Bab 1 saya (latar belakang, fokus, rumusan, tujuan, manfaat). Tunjukkan jika ada ketidaksinkronan istilah atau lompatan logika antar sub-bab:',
    isDefault: true,
  },

  // BAB 2 KUALITATIF (10)
  {
    id: 111,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#SintesisTemaLiteratur',
    category: 'Tinjauan Pustaka',
    desc: 'Mengelompokkan literatur berdasarkan tema besar',
    promptText:
      'Berdasarkan ringkasan artikel jurnal yang saya tempel berikut, bantu saya mengelompokkan temuan-temuan kualitatif tersebut ke dalam beberapa tema utama tanpa mengarang referensi baru:',
    isDefault: true,
  },
  {
    id: 112,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#MatriksKajianTerdahulu',
    category: 'Penelitian Terdahulu',
    desc: 'Membandingkan persamaan & perbedaan studi',
    promptText:
      'Bantu saya merapikan narasi perbandingan persamaan, perbedaan konteks, dan kebaruan penelitian saya dibandingkan 3 studi kualitatif terdahulu yang saya lampirkan:',
    isDefault: true,
  },
  {
    id: 113,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#CelahKualitatif',
    category: 'Research Gap',
    desc: 'Menemukan sudut pandang pengalaman yang belum digali',
    promptText:
      'Dari rangkuman penelitian terdahulu ini, sudut pandang subjek atau konteks fenomena apa yang tampak belum banyak dieksplorasi secara kualitatif?',
    isDefault: true,
  },
  {
    id: 114,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#KerangkaKonseptualKual',
    category: 'Kerangka Pemikiran',
    desc: 'Meninjau alur logis kerangka konsep kualitatif',
    promptText:
      'Evaluasi draf kerangka konseptual kualitatif saya berikut. Apakah hubungan antar konsep sudah digambarkan sebagai alur pemahaman (bukan model hipotesis statistik)?',
    isDefault: true,
  },
  {
    id: 115,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#RelevansiGrandTheory',
    category: 'Landasan Teori',
    desc: 'Mengecek kesesuaian teori utama dengan fenomena',
    promptText:
      'Tinjau alasan saya memilih teori ini sebagai kacamata analisis (lens) penelitian kualitatif. Apa kekuatan dan keterbatasan teori tersebut untuk menjelaskan fenomena saya?',
    isDefault: true,
  },
  {
    id: 116,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#ParafraseEtisBab2',
    category: 'Parafrase Akademik',
    desc: 'Memperjelas kalimat sintesis agar bebas plagiarisme',
    promptText:
      'Bantu saya menyusun ulang kalimat sintesis teori berikut dengan bahasa akademik Indonesia yang lebih natural dan lugas tanpa mengubah makna asli maupun sumber sitasinya:',
    isDefault: true,
  },
  {
    id: 117,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#KritikKajianPustaka',
    category: 'Evaluasi Draf',
    desc: 'Mendeteksi paragraf yang hanya berupa daftar kutipan',
    promptText:
      'Periksa paragraf tinjauan pustaka saya berikut. Tandai bagian yang masih sekadar merangkum satu per satu penulis ("A mengatakan..., B mengatakan...") dan sarankan cara mensintesiskannya secara kritis:',
    isDefault: true,
  },
  {
    id: 118,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#KeterkaitanKonteksLokal',
    category: 'Tinjauan Pustaka',
    desc: 'Menghubungkan literatur global dengan konteks lokal',
    promptText:
      'Bantu saya mengevaluasi apakah jembatan argumen antara literatur internasional yang saya kutip dengan konteks lokal penelitian di Indonesia sudah cukup logis:',
    isDefault: true,
  },
  {
    id: 119,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#CekAsumsiTeoritis',
    category: 'Landasan Teori',
    desc: 'Menjaga keterbukaan peneliti terhadap temuan lapangan',
    promptText:
      'Periksa apakah bahasa yang saya gunakan di Bab 2 terdengar terlalu dogmatis atau mengasumsikan jawaban sebelum data lapangan dikumpulkan. Berikan saran kalimat yang lebih reflektif:',
    isDefault: true,
  },
  {
    id: 120,
    method: 'Kualitatif',
    chapter: 'Bab 2',
    tag: '#RingkasanAlurBab2',
    category: 'Struktur Penulisan',
    desc: 'Memastikan transisi mulus menuju Bab 3 Metodologi',
    promptText:
      'Evaluasi paragraf penutup Bab 2 saya. Apakah sudah merangkum celah penelitian dan menjembatani alasan pemilihan pendekatan kualitatif di Bab 3?',
    isDefault: true,
  },

  // BAB 3 KUALITATIF (10)
  {
    id: 121,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#DesainKualitatif',
    category: 'Jenis & Pendekatan',
    desc: 'Menilai ketepatan fenomenologi, studi kasus, atau etnografi',
    promptText:
      'Berdasarkan rumusan masalah saya berikut, evaluasi apakah pemilihan desain kualitatif (fenomenologi/studi kasus/naratif/grounded theory) yang saya tulis sudah tepat dan beralasan kuat:',
    isDefault: true,
  },
  {
    id: 122,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#PurposiveSampling',
    category: 'Informan Penelitian',
    desc: 'Menajamkan kriteria inklusi dan eksklusi informan',
    promptText:
      'Tinjau kriteria pemilihan informan (purposive/snowball sampling) saya berikut. Apakah setiap kriteria sudah jelas dan mendukung kekayaan informasi (information-rich cases)?',
    isDefault: true,
  },
  {
    id: 123,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#PedomanWawancara',
    category: 'Instrumen Penelitian',
    desc: 'Menguji apakah pertanyaan wawancara tidak mengarahkan',
    promptText:
      'Audit daftar pertanyaan wawancara semi-terstruktur saya berikut. Tandai pertanyaan yang bersifat tertutup (ya/tidak) atau mengarahkan (leading questions), lalu sarankan revisi pertanyaan terbuka:',
    isDefault: true,
  },
  {
    id: 124,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#ProbingQuestions',
    category: 'Instrumen Penelitian',
    desc: 'Membuat pertanyaan lanjutan untuk menggali lebih dalam',
    promptText:
      'Untuk setiap pertanyaan inti wawancara berikut, berikan contoh 2 pertanyaan pendalaman (probing) yang sopan dan netral agar informan bercerita lebih rinci tentang pengalamannya:',
    isDefault: true,
  },
  {
    id: 125,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#LembarObservasi',
    category: 'Teknik Pengumpulan Data',
    desc: 'Merapikan fokus panduan observasi lapangan',
    promptText:
      'Evaluasi draf panduan observasi kualitatif saya berikut. Aspek perilaku, interaksi, atau konteks fisik apa yang belum tercakup tetapi relevan dengan rumusan masalah?',
    isDefault: true,
  },
  {
    id: 126,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#KeabsahanDataKualitatif',
    category: 'Trustworthiness',
    desc: 'Meninjau rencana triangulasi & member checking',
    promptText:
      'Periksa prosedur keabsahan data (kredibilitas, transferabilitas, dependabilitas, konfirmabilitas) pada Bab 3 saya. Apakah penerapannya konkret dan realistis dilakukan?',
    isDefault: true,
  },
  {
    id: 127,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#AlurAnalisisTematik',
    category: 'Teknik Analisis Data',
    desc: 'Memastikan kejelasan tahap reduksi hingga penarikan tema',
    promptText:
      'Tinjau deskripsi tahapan analisis data kualitatif saya (misal: transkripsi, koding awal, pengelompokan tema, penarikan makna). Apakah setiap langkah mudah diikuti dan transparan?',
    isDefault: true,
  },
  {
    id: 128,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#EtikaInforman',
    category: 'Etika Penelitian',
    desc: 'Cek kelengkapan informed consent & anonimitas',
    promptText:
      'Evaluasi bagian etika penelitian kualitatif saya (informed consent, kerahasiaan identitas, hak mengundurkan diri, penyimpanan rekaman). Adakah aspek perlindungan informan yang terlewat?',
    isDefault: true,
  },
  {
    id: 129,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#RefleksivitasPeneliti',
    category: 'Peran Peneliti',
    desc: 'Menulis posisi peneliti untuk meminimalkan bias',
    promptText:
      'Bantu saya meninjau paragraf peran peneliti (researcher as instrument) dan refleksivitas berikut agar jujur mengakui potensi bias serta menjelaskan cara mengendalikannya (bracketing):',
    isDefault: true,
  },
  {
    id: 130,
    method: 'Kualitatif',
    chapter: 'Bab 3',
    tag: '#SaturasiData',
    category: 'Informan Penelitian',
    desc: 'Menjelaskan kriteria kecukupan jumlah informan',
    promptText:
      'Periksa penjelasan saya mengenai penentuan titik jenuh data (data saturation). Apakah argumen kapan wawancara dihentikan sudah jelas dan sesuai kaidah kualitatif?',
    isDefault: true,
  },

  // BAB 4 KUALITATIF (10)
  {
    id: 131,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#ReviewKodingAwal',
    category: 'Analisis Data',
    desc: 'Mengecek konsistensi label kode dari kutipan transkrip',
    promptText:
      'Berikut adalah beberapa potongan kutipan transkrip yang telah saya beri kode awal secara anonim. Bantu saya memeriksa apakah label kodenya sudah konsisten dan mencerminkan makna kutipan:',
    isDefault: true,
  },
  {
    id: 132,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#PengelompokanTema',
    category: 'Analisis Tematik',
    desc: 'Menguji tumpang tindih antar tema temuan',
    promptText:
      'Tinjau daftar tema dan sub-tema hasil koding kualitatif saya berikut. Tunjukkan jika ada tema yang tumpang tindih, terlalu luas, atau kurang menggambarkan inti data:',
    isDefault: true,
  },
  {
    id: 133,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#NarasiTemuanKutipan',
    category: 'Penyajian Hasil',
    desc: 'Menyelaraskan narasi peneliti dengan kutipan informan',
    promptText:
      'Evaluasi paragraf temuan Bab 4 saya berikut. Apakah interpretasi saya sudah berakar kuat pada kutipan informan (verbatim) dan tidak melampaui apa yang dikatakan data?',
    isDefault: true,
  },
  {
    id: 134,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#DiskusiDenganTeori',
    category: 'Pembahasan',
    desc: 'Mendialogkan temuan lapangan dengan Bab 2',
    promptText:
      'Bantu saya memeriksa bagian pembahasan berikut: apakah saya sudah secara eksplisit mendialogkan temuan lapangan dengan teori dan penelitian terdahulu (mengonfirmasi, memperluas, atau berbeda)?',
    isDefault: true,
  },
  {
    id: 135,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#NegativeCaseAnalysis',
    category: 'Validasi Temuan',
    desc: 'Membahas pandangan informan yang berbeda/unik',
    promptText:
      'Dalam data saya ada satu sudut pandang informan yang bertentangan dengan pola mayoritas. Bantu saya merumuskan cara membahas kasus kontras ini secara objektif dan analitis:',
    isDefault: true,
  },
  {
    id: 136,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#AnonimitasKutipan',
    category: 'Etika Penyajian',
    desc: 'Memastikan identitas informan aman di dalam kutipan',
    promptText:
      'Periksa kutipan transkrip berikut sebelum dimasukkan ke laporan akhir. Tandai kata, nama tempat, atau jabatan yang berpotensi mengungkap identitas asli informan:',
    isDefault: true,
  },
  {
    id: 137,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#KedalamanInterpretasi',
    category: 'Pembahasan',
    desc: 'Mendorong analisis melampaui sekadar deskripsi',
    promptText:
      'Bacalah paragraf pembahasan saya berikut. Tunjukkan bagian yang masih terlalu deskriptif (hanya mengulang isi wawancara) dan berikan pertanyaan pemantik agar analisis saya lebih mendalam:',
    isDefault: true,
  },
  {
    id: 138,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#TriangulasiNarasi',
    category: 'Keabsahan Data',
    desc: 'Menggabungkan hasil wawancara, observasi, & dokumen',
    promptText:
      'Evaluasi cara saya memadukan bukti dari wawancara, catatan observasi, dan dokumen di paragraf berikut. Apakah kesesuaian maupun perbedaan antar sumber sudah dijelaskan jelas?',
    isDefault: true,
  },
  {
    id: 139,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#ReduksiBiasPembahasan',
    category: 'Evaluasi Draf',
    desc: 'Mendeteksi klaim berlebihan/generalisasi keliru',
    promptText:
      'Audit paragraf pembahasan kualitatif saya berikut. Tandai kalimat yang terdengar menggeneralisasi temuan ke seluruh populasi secara berlebihan, lalu sarankan pilihan kata yang lebih akurat:',
    isDefault: true,
  },
  {
    id: 140,
    method: 'Kualitatif',
    chapter: 'Bab 4',
    tag: '#StrukturTabelTematik',
    category: 'Penyajian Hasil',
    desc: 'Merapikan ringkasan matriks tema dan kode',
    promptText:
      'Bantu saya meninjau struktur tabel ringkasan temuan (Kolom: Tema, Sub-tema, Indikator/Kode, Contoh Bukti) agar mudah dipahami pembaca dan dosen penguji:',
    isDefault: true,
  },

  // BAB 5 KUALITATIF (10)
  {
    id: 141,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#KesimpulanMenjawabRM',
    category: 'Kesimpulan',
    desc: 'Cek apakah kesimpulan menjawab tiap rumusan masalah',
    promptText:
      'Bandingkan rumusan masalah Bab 1 dan draf kesimpulan Bab 5 saya berikut. Apakah seluruh pertanyaan penelitian telah terjawab berdasarkan temuan lapangan tanpa menambah data baru?',
    isDefault: true,
  },
  {
    id: 142,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#PadatkanKesimpulanKual',
    category: 'Kesimpulan',
    desc: 'Menyaring inti makna temuan agar tidak bertele-tele',
    promptText:
      'Tinjau kesimpulan kualitatif saya berikut. Tandai kalimat yang hanya mengulang uraian panjang dari Bab 4 dan sarankan cara memadatkannya menjadi inti temuan yang kuat:',
    isDefault: true,
  },
  {
    id: 143,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#ImplikasiPraktisKual',
    category: 'Implikasi',
    desc: 'Menghubungkan makna temuan dengan rekomendasi aksi',
    promptText:
      'Periksa bagian implikasi praktis penelitian kualitatif saya. Apakah setiap rekomendasi benar-benar diturunkan dari temuan lapangan yang ada?',
    isDefault: true,
  },
  {
    id: 144,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#KeterbatasanKualitatif',
    category: 'Keterbatasan Studi',
    desc: 'Merumuskan keterbatasan secara jujur & metodologis',
    promptText:
      'Bantu saya merapikan paragraf keterbatasan penelitian kualitatif (misal akses informan, konteks waktu, sifat data subjektif) dengan nada reflektif dan profesional:',
    isDefault: true,
  },
  {
    id: 145,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#SaranPenelitiBerikutnya',
    category: 'Saran',
    desc: 'Merancang ide riset lanjutan dari temuan yang ada',
    promptText:
      'Berdasarkan keterbatasan dan temuan unik penelitian kualitatif saya berikut, evaluasi apakah saran bagi peneliti selanjutnya sudah spesifik dan layak diteliti:',
    isDefault: true,
  },
  {
    id: 146,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#SaranPraktisiKualitatif',
    category: 'Saran',
    desc: 'Memastikan saran operasional realistis bagi lokus riset',
    promptText:
      'Audit daftar saran praktis saya berikut untuk memastikan tidak terdengar menggurui, realistis diterapkan di lokasi penelitian, dan merujuk langsung pada hasil temuan:',
    isDefault: true,
  },
  {
    id: 147,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#CekNadaBahasaBab5',
    category: 'Evaluasi Draf',
    desc: 'Memastikan kesimpulan bebas klaim statistik keliru',
    promptText:
      'Periksa draf Bab 5 kualitatif saya dari kata-kata yang tidak sesuai paradigma (seperti "signifikan secara statistik", "membuktikan secara mutlak", atau "berlaku untuk semua"):',
    isDefault: true,
  },
  {
    id: 148,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#AbstrakDariBab5',
    category: 'Finalisasi',
    desc: 'Merangkum esensi konteks, metode, temuan, & implikasi',
    promptText:
      'Periksa draf abstrak skripsi kualitatif saya berikut. Apakah sudah memuat latar belakang singkat, tujuan, pendekatan & informan, temuan tema utama, dan implikasi dalam satu paragraf padat?',
    isDefault: true,
  },
  {
    id: 149,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#SimulasiTanyaPengujiKual',
    category: 'Persiapan Sidang',
    desc: 'Memprediksi pertanyaan kritis penguji kualitatif',
    promptText:
      'Bertindaklah sebagai dosen penguji skripsi kualitatif. Dari ringkasan penelitian saya ini, buatkan 5 pertanyaan kritis seputar keabsahan data, bias peneliti, dan kedalaman temuan:',
    isDefault: true,
  },
  {
    id: 150,
    method: 'Kualitatif',
    chapter: 'Bab 5',
    tag: '#ChecklistFinalKualitatif',
    category: 'Finalisasi',
    desc: 'Audit koherensi keseluruhan dari Bab 1 hingga Bab 5',
    promptText:
      'Lakukan pemeriksaan konsistensi benang merah antara judul, rumusan masalah, metode pengumpulan data, tema temuan, dan kesimpulan kualitatif saya berikut:',
    isDefault: true,
  },
];

// ============================================================================
// 50 DEFAULT PROMPT KUANTITATIF (10 Prompt per Bab: Bab 1 s.d. Bab 5)
// ============================================================================
const DEFAULT_QUANTITATIVE_PROMPTS: PromptTemplate[] = [
  // BAB 1 KUANTITATIF (10)
  {
    id: 201,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#LatarBelakangKuantitatif',
    category: 'Latar Belakang',
    desc: 'Menguji alur data empiris & masalah terukur',
    promptText:
      'Evaluasi draf latar belakang kuantitatif saya berikut. Apakah masalah penelitian sudah didukung indikator angka/fenomena terukur dan mengarah logis ke variabel yang diteliti tanpa menambah data baru?',
    isDefault: true,
  },
  {
    id: 202,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#RumusanMasalahKuanti',
    category: 'Rumusan Masalah',
    desc: 'Memastikan rumusan masalah menyebutkan variabel & relasi',
    promptText:
      'Periksa draf rumusan masalah kuantitatif saya berikut. Apakah sudah jelas menyatakan variabel bebas (X), variabel terikat (Y), serta sifat hubungannya (pengaruh, hubungan, atau perbedaan)?',
    isDefault: true,
  },
  {
    id: 203,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#TujuanPenelitianKuanti',
    category: 'Tujuan Penelitian',
    desc: 'Menyelaraskan tujuan dengan uji statistik yang direncanakan',
    promptText:
      'Tinjau keselarasan antara rumusan masalah dan tujuan penelitian kuantitatif saya berikut. Apakah tujuannya bersifat terukur (menguji, menganalisis pengaruh, membandingkan)?',
    isDefault: true,
  },
  {
    id: 204,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#ManfaatTeoritisKuanti',
    category: 'Manfaat Penelitian',
    desc: 'Menajamkan kontribusi pembuktian empiris terhadap teori',
    promptText:
      'Bantu saya meninjau manfaat teoritis penelitian kuantitatif ini agar menjelaskan kontribusi bukti empiris terhadap pengembangan atau pengujian model teori yang dirujuk:',
    isDefault: true,
  },
  {
    id: 205,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#ManfaatPraktisKuanti',
    category: 'Manfaat Penelitian',
    desc: 'Menjelaskan dasar pengambilan keputusan berbasis data',
    promptText:
      'Evaluasi poin manfaat praktis penelitian kuantitatif saya berikut agar terhubung dengan pengambilan keputusan berbasis bukti (data-driven) bagi instansi atau objek penelitian:',
    isDefault: true,
  },
  {
    id: 206,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#BatasanMasalahKuanti',
    category: 'Batasan Masalah',
    desc: 'Membatasi variabel, populasi, dan periode pengukuran',
    promptText:
      'Periksa batasan masalah kuantitatif saya berikut. Apakah variabel yang diteliti, cakupan populasi, instrumen, dan rentang waktu pengumpulan data sudah terdefinisi tegas?',
    isDefault: true,
  },
  {
    id: 207,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#IdentifikasiMasalah',
    category: 'Identifikasi Masalah',
    desc: 'Memilah masalah inti dari gejala permukaan',
    promptText:
      'Dari daftar identifikasi masalah yang saya tulis berikut, bantu saya mengevaluasi mana yang paling relevan dan terukur untuk dijadikan fokus pengujian variabel pada penelitian ini:',
    isDefault: true,
  },
  {
    id: 208,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#UrgensiDataEmpiris',
    category: 'Latar Belakang',
    desc: 'Mengecek celah antara ekspektasi dan realita angka',
    promptText:
      'Bertindaklah sebagai dosen pembimbing. Tandai kalimat di latar belakang kuantitatif saya yang masih membuat klaim besar (misal "banyak", "menurun drastis") tanpa merujuk data spesifik:',
    isDefault: true,
  },
  {
    id: 209,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#KonsistensiNamaVariabel',
    category: 'Struktur Penulisan',
    desc: 'Memastikan penamaan variabel konsisten di Bab 1',
    promptText:
      'Periksa judul, identifikasi masalah, rumusan masalah, dan tujuan penelitian saya berikut. Apakah penamaan seluruh variabel sudah 100% konsisten dari awal hingga akhir Bab 1?',
    isDefault: true,
  },
  {
    id: 210,
    method: 'Kuantitatif',
    chapter: 'Bab 1',
    tag: '#KebaruanModelKuanti',
    category: 'Latar Belakang',
    desc: 'Memperjelas novelty penambahan variabel/konteks baru',
    promptText:
      'Bantu saya menajamkan kalimat kebaruan (novelty) penelitian kuantitatif ini berdasarkan kombinasi variabel, variabel mediasi/moderasi, atau populasi baru yang saya jelaskan:',
    isDefault: true,
  },

  // BAB 2 KUANTITATIF (10)
  {
    id: 211,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#SintesisJurnalKuanti',
    category: 'Tinjauan Pustaka',
    desc: 'Membandingkan hasil statistik studi terdahulu',
    promptText:
      'Bantu saya membandingkan arah hubungan antar variabel, ukuran sampel, dan temuan utama dari ringkasan beberapa jurnal kuantitatif berikut tanpa mengarang angka atau kutipan baru:',
    isDefault: true,
  },
  {
    id: 212,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#LogikaHipotesis',
    category: 'Pengembangan Hipotesis',
    desc: 'Menguji kekuatan argumen di balik tiap hipotesis (H1, H2)',
    promptText:
      'Evaluasi draf argumen pengembangan hipotesis berikut. Apakah alasan teoritis dan dukungan bukti empiris terdahulu sudah cukup kuat untuk merumuskan arah hipotesis tersebut?',
    isDefault: true,
  },
  {
    id: 213,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#CekArahHipotesis',
    category: 'Pengembangan Hipotesis',
    desc: 'Membedakan rumusan hipotesis nol (H0) & alternatif (Ha)',
    promptText:
      'Periksa perumusan hipotesis statistik (H0 dan Ha) saya berikut agar sesuai dengan uji yang dipilih (satu arah atau dua arah) dan selaras dengan rumusan masalah:',
    isDefault: true,
  },
  {
    id: 214,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#KerangkaPemikiranKuanti',
    category: 'Kerangka Pemikiran',
    desc: 'Menilai kelengkapan bagan hubungan antar variabel',
    promptText:
      'Tinjau deskripsi model kerangka pemikiran kuantitatif saya berikut (variabel X, M/Z jika ada, dan Y). Apakah alur panah hubungan sudah sesuai dengan teori utama yang dipakai?',
    isDefault: true,
  },
  {
    id: 215,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#GapHasilInkonsisten',
    category: 'Research Gap',
    desc: 'Menonjolkan perbedaan temuan signifikan vs tidak signifikan',
    promptText:
      'Dari ringkasan studi terdahulu yang memiliki hasil bertentangan ini, bantu saya menyusun narasi research gap yang objektif untuk menjustifikasi pengujian ulang pada konteks saya:',
    isDefault: true,
  },
  {
    id: 216,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#DimensiDanIndikator',
    category: 'Landasan Teori',
    desc: 'Mengecek turunan indikator dari definisi konseptual',
    promptText:
      'Periksa apakah dimensi dan indikator yang saya pilih untuk variabel berikut benar-benar mencerminkan definisi konseptual dari teori yang saya rujuk:',
    isDefault: true,
  },
  {
    id: 217,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#JustifikasiMediasiModerasi',
    category: 'Kerangka Pemikiran',
    desc: 'Memastikan peran variabel mediator/moderator logis',
    promptText:
      'Evaluasi argumen saya dalam menempatkan variabel ini sebagai mediator/moderator. Apakah mekanisme pengaruh tidak langsung atau interaksinya sudah didukung landasan teori yang kuat?',
    isDefault: true,
  },
  {
    id: 218,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#ParafraseEtisKuanti',
    category: 'Parafrase Akademik',
    desc: 'Menulis ulang definisi teori secara lugas & ilmiah',
    promptText:
      'Bantu saya memparafrasekan paragraf landasan teori kuantitatif berikut agar lebih ringkas, formal, dan tetap menjaga akurasi istilah teknis maupun sitasi aslinya:',
    isDefault: true,
  },
  {
    id: 219,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#EvaluasiKebaharuanJurnal',
    category: 'Penelitian Terdahulu',
    desc: 'Menilai kelayakan rentang tahun & relevansi rujukan',
    promptText:
      'Berikut daftar ringkas tema dan tahun jurnal referensi saya. Bagian teori atau hipotesis mana yang sebaiknya diperkuat dengan bukti empiris yang lebih mutakhir?',
    isDefault: true,
  },
  {
    id: 220,
    method: 'Kuantitatif',
    chapter: 'Bab 2',
    tag: '#KoherensiBab2KeBab3',
    category: 'Struktur Penulisan',
    desc: 'Menjembatani kerangka konsep ke operasionalisasi variabel',
    promptText:
      'Tinjau transisi akhir Bab 2 saya. Apakah hubungan antar konsep dan daftar indikator sudah siap diturunkan menjadi tabel operasionalisasi variabel dan kuesioner di Bab 3?',
    isDefault: true,
  },

  // BAB 3 KUANTITATIF (10)
  {
    id: 221,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#OperasionalisasiVariabel',
    category: 'Variabel Penelitian',
    desc: 'Audit skala ukur (nominal/ordinal/interval/rasio)',
    promptText:
      'Periksa tabel operasionalisasi variabel saya berikut (Variabel, Definisi Operasional, Indikator, Skala Ukur, Item). Apakah skala pengukuran yang ditentukan sudah tepat?',
    isDefault: true,
  },
  {
    id: 222,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#TeknikSamplingKuanti',
    category: 'Populasi & Sampel',
    desc: 'Menilai ketepatan probability vs non-probability sampling',
    promptText:
      'Berdasarkan karakteristik populasi saya berikut, evaluasi apakah pemilihan teknik sampling dan alasan penggunaannya di Bab 3 sudah tepat secara metodologis:',
    isDefault: true,
  },
  {
    id: 223,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#ValidasiPerhitunganSampel',
    category: 'Populasi & Sampel',
    desc: 'Cek kesesuaian rumus jumlah sampel (Slovin/Cochran/G*Power)',
    promptText:
      'Tinjau argumen dan parameter rumus penentuan ukuran sampel yang saya gunakan berikut. Apakah margin of error, tingkat kepercayaan, atau kriteria minimal sudah sesuai dengan teknik analisis data?',
    isDefault: true,
  },
  {
    id: 224,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#AuditItemKuesioner',
    category: 'Instrumen Penelitian',
    desc: 'Mendeteksi pertanyaan ambigu atau double-barreled',
    promptText:
      'Audit daftar butir pernyataan kuesioner skala Likert saya berikut. Tandai butir yang bermakna ganda (double-barreled), mengandung jargon sulit, atau berpotensi menimbulkan bias jawaban:',
    isDefault: true,
  },
  {
    id: 225,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#RencanaUjiValiditas',
    category: 'Validitas & Reliabilitas',
    desc: 'Memeriksa prosedur uji validitas & reliabilitas instrumen',
    promptText:
      'Evaluasi rencana pengujian validitas (isi/konstruk) dan reliabilitas (misal Cronbach Alpha/CR) yang saya tulis di Bab 3. Apakah kriteria ambang batasnya sudah jelas disebutkan?',
    isDefault: true,
  },
  {
    id: 226,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#UjiAsumsiKlasik',
    category: 'Teknik Analisis Data',
    desc: 'Cek kesesuaian syarat uji parametrik yang dipilih',
    promptText:
      'Berdasarkan metode analisis yang saya pilih (regresi linear/ANOVA/SEM/t-test), periksa apakah daftar uji asumsi klasik atau prasyarat yang saya cantumkan sudah lengkap dan relevan:',
    isDefault: true,
  },
  {
    id: 227,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#JustifikasiUjiStatistik',
    category: 'Teknik Analisis Data',
    desc: 'Memastikan pemilihan uji sesuai skala data & hipotesis',
    promptText:
      'Periksa kesesuaian antara jenis hipotesis, jumlah variabel, skala data, dan metode uji statistik yang saya rencanakan berikut. Apakah ada alternatif metode yang lebih tepat?',
    isDefault: true,
  },
  {
    id: 228,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#ProsedurPilotStudy',
    category: 'Pengumpulan Data',
    desc: 'Merapikan langkah uji coba instrumen sebelum survei',
    promptText:
      'Evaluasi tahapan uji coba kuesioner (pilot study) saya berikut. Apa saja informasi penting yang wajib didokumentasikan saat menganalisis respons awal?',
    isDefault: true,
  },
  {
    id: 229,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#PenangananMissingData',
    category: 'Pengolahan Data',
    desc: 'Menentukan kriteria data bersih & penanganan outlier',
    promptText:
      'Bantu saya meninjau paragraf prosedur pembersihan data (data screening, missing value, dan penanganan outlier) agar transparan dan dapat direplikasi:',
    isDefault: true,
  },
  {
    id: 230,
    method: 'Kuantitatif',
    chapter: 'Bab 3',
    tag: '#EtikaDataKuantitatif',
    category: 'Etika Penelitian',
    desc: 'Memastikan privasi responden & izin penggunaan data',
    promptText:
      'Tinjau bagian etika pengumpulan data kuantitatif saya (anonimitas survei, persetujuan responden, izin dataset sekunder). Apakah ada aspek keamanan data yang perlu ditambahkan?',
    isDefault: true,
  },

  // BAB 4 KUANTITATIF (10)
  {
    id: 231,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#NarasiProfilResponden',
    category: 'Statistik Deskriptif',
    desc: 'Menyajikan karakteristik sampel secara informatif',
    promptText:
      'Berdasarkan ringkasan angka demografi responden yang saya berikan berikut, bantu saya mengevaluasi cara menarasikan distribusi sampel secara ringkas tanpa mengulang seluruh isi tabel:',
    isDefault: true,
  },
  {
    id: 232,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#InterpretasiValiditasRel',
    category: 'Hasil Uji Instrumen',
    desc: 'Cek ketepatan penulisan hasil validitas & reliabilitas',
    promptText:
      'Periksa paragraf interpretasi hasil uji validitas dan reliabilitas saya berikut. Apakah perbandingan nilai hitung dengan ambang batas serta keputusan kelayakan indikator sudah tepat?',
    isDefault: true,
  },
  {
    id: 233,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#InterpretasiAsumsiKlasik',
    category: 'Hasil Uji Prasyarat',
    desc: 'Menilai kejelasan laporan normalitas & multikolinearitas',
    promptText:
      'Evaluasi cara saya melaporkan hasil uji asumsi klasik (normalitas, multikolinearitas, heteroskedastisitas) berikut. Pastikan tidak ada kesalahan tafsir arah nilai signifikansi (p-value):',
    isDefault: true,
  },
  {
    id: 234,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#AuditTafsirPValue',
    category: 'Uji Hipotesis',
    desc: 'Mencegah salah tafsir signifikansi statistik (p-value)',
    promptText:
      'Tinjau kalimat interpretasi koefisien, t-statistik/F-statistik, dan p-value yang saya tulis berikut. Apakah kesimpulan menolak atau gagal menolak H0 sudah akurat secara statistik?',
    isDefault: true,
  },
  {
    id: 235,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#InterpretasiRSquared',
    category: 'Evaluasi Model',
    desc: 'Menjelaskan koefisien determinasi secara proporsional',
    promptText:
      'Periksa penjelasan saya mengenai nilai R-squared / Adjusted R-squared berikut. Apakah saya sudah menjelaskan persentase varians yang dijelaskan sekaligus sisa faktor di luar model?',
    isDefault: true,
  },
  {
    id: 236,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#BahasHipotesisDitolak',
    category: 'Pembahasan',
    desc: 'Menganalisis alasan teoritis bila hasil tidak signifikan',
    promptText:
      'Salah satu hipotesis saya ternyata tidak signifikan secara statistik. Bantu saya memeriksa argumen pembahasan saya agar objektif menjelaskan faktor konteks, sampel, atau teori yang mungkin melatarbelakanginya:',
    isDefault: true,
  },
  {
    id: 237,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#BandingkanDenganLiteratur',
    category: 'Pembahasan',
    desc: 'Mengaitkan angka temuan dengan penelitian Bab 2',
    promptText:
      'Evaluasi paragraf pembahasan kuantitatif saya berikut. Apakah saya sudah menghubungkan arah pengaruh dan besaran efek temuan saya dengan hasil penelitian terdahulu yang relevan?',
    isDefault: true,
  },
  {
    id: 238,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#CekEffectSize',
    category: 'Interpretasi Lanjutan',
    desc: 'Membedakan signifikansi statistik vs makna praktis',
    promptText:
      'Tinjau apakah pembahasan saya sudah mempertimbangkan besaran efek (effect size / koefisien terstandar) agar tidak hanya fokus pada nilai p-value semata:',
    isDefault: true,
  },
  {
    id: 239,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#AuditTabelDanGrafik',
    category: 'Penyajian Hasil',
    desc: 'Memastikan label, satuan, dan catatan kaki tabel rapi',
    promptText:
      'Periksa deskripsi struktur tabel statistik/grafik Bab 4 saya berikut (judul tabel, satuan, angka desimal, catatan signifikansi). Apakah sudah mudah dibaca sesuai standar karya ilmiah?',
    isDefault: true,
  },
  {
    id: 240,
    method: 'Kuantitatif',
    chapter: 'Bab 4',
    tag: '#CekKlaimKausalitas',
    category: 'Evaluasi Draf',
    desc: 'Menghindari klaim sebab-akibat pada data korelasional',
    promptText:
      'Audit pembahasan saya berikut: jika desain penelitian saya bersifat potong lintang (cross-sectional)/korelasional, tandai kalimat yang terlalu kuat mengklaim hubungan sebab-akibat mutlak:',
    isDefault: true,
  },

  // BAB 5 KUANTITATIF (10)
  {
    id: 241,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#KesimpulanHipotesis',
    category: 'Kesimpulan',
    desc: 'Menjawab tiap rumusan masalah berdasarkan uji hipotesis',
    promptText:
      'Bandingkan rumusan masalah, hasil uji hipotesis Bab 4, dan draf kesimpulan Bab 5 saya berikut. Pastikan keputusan statistik (diterima/ditolak) dan narasinya konsisten 100%:',
    isDefault: true,
  },
  {
    id: 242,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#RingkasTanpaAngkaBerlebih',
    category: 'Kesimpulan',
    desc: 'Merapikan kesimpulan agar padat & mudah dipahami',
    promptText:
      'Tinjau draf kesimpulan kuantitatif saya berikut. Sarankan cara menyajikan inti jawaban secara ringkas tanpa menumpuk kembali seluruh output tabel statistik dari Bab 4:',
    isDefault: true,
  },
  {
    id: 243,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#ImplikasiManajerial',
    category: 'Implikasi',
    desc: 'Menurunkan prioritas aksi dari variabel berpengaruh kuat',
    promptText:
      'Periksa bagian implikasi praktis/manajerial saya. Apakah prioritas rekomendasi sudah diarahkan pada variabel atau indikator yang terbukti paling berpengaruh dalam data?',
    isDefault: true,
  },
  {
    id: 244,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#KeterbatasanKuantitatif',
    category: 'Keterbatasan Studi',
    desc: 'Mencatat batas sampel, metode, & cakupan variabel',
    promptText:
      'Bantu saya meninjau paragraf keterbatasan penelitian kuantitatif (seperti ukuran sampel, desain cross-sectional, self-report bias, atau nilai R-squared) secara jujur dan objektif:',
    isDefault: true,
  },
  {
    id: 245,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#SaranRisetLanjutanKuanti',
    category: 'Saran',
    desc: 'Merekomendasikan variabel baru atau desain longitudinal',
    promptText:
      'Evaluasi saran untuk peneliti berikutnya pada Bab 5 saya. Apakah rekomendasi penambahan variabel lain, perluasan populasi, atau uji longitudinal sudah terhubung dengan keterbatasan studi?',
    isDefault: true,
  },
  {
    id: 246,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#SaranPraktisTerukur',
    category: 'Saran',
    desc: 'Menulis rekomendasi operasional yang terukur',
    promptText:
      'Audit daftar saran praktis saya berikut agar jelas siapa pihak pelaksananya, tindakan apa yang disarankan, dan indikator apa yang dapat dipantau:',
    isDefault: true,
  },
  {
    id: 247,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#CekGeneralisasiBab5',
    category: 'Evaluasi Draf',
    desc: 'Menjaga klaim kesimpulan tetap dalam batas populasi',
    promptText:
      'Periksa kesimpulan kuantitatif saya agar tidak mengklaim generalisasi melampaui karakteristik populasi dan teknik sampling yang digunakan:',
    isDefault: true,
  },
  {
    id: 248,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#AbstrakKuantitatif',
    category: 'Finalisasi',
    desc: 'Audit kelengkapan unsur abstrak kuantitatif',
    promptText:
      'Periksa draf abstrak skripsi kuantitatif saya berikut. Apakah sudah memuat tujuan, metode/jumlah sampel, teknik analisis, hasil statistik utama, dan simpulan secara padat?',
    isDefault: true,
  },
  {
    id: 249,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#SimulasiTanyaPengujiKuanti',
    category: 'Persiapan Sidang',
    desc: 'Memprediksi pertanyaan kritis penguji kuantitatif',
    promptText:
      'Bertindaklah sebagai dosen penguji skripsi kuantitatif. Dari ringkasan penelitian saya ini, buatkan 5 pertanyaan kritis mengenai validitas, sampling, asumsi statistik, dan interpretasi hasil:',
    isDefault: true,
  },
  {
    id: 250,
    method: 'Kuantitatif',
    chapter: 'Bab 5',
    tag: '#ChecklistFinalKuantitatif',
    category: 'Finalisasi',
    desc: 'Audit konsistensi penuh angka & variabel Bab 1–5',
    promptText:
      'Lakukan pemeriksaan konsistensi benang merah antara judul, rumusan masalah, hipotesis, metode analisis, hasil pengujian, dan kesimpulan kuantitatif saya berikut:',
    isDefault: true,
  },
];

const ALL_DEFAULT_PROMPTS: PromptTemplate[] = [
  ...DEFAULT_QUALITATIVE_PROMPTS,
  ...DEFAULT_QUANTITATIVE_PROMPTS,
];

const STORAGE_KEY = 'trackripsi_prompts';
const MAX_HISTORY = 30;

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<PromptTemplate[]>(ALL_DEFAULT_PROMPTS);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // Stack History untuk Undo & Redo
  const [historyPast, setHistoryPast] = useState<PromptTemplate[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<PromptTemplate[][]>([]);

  // Filter & Pencarian
  const [activeMethod, setActiveMethod] = useState<ResearchMethod>('Kualitatif');
  const [activeChapter, setActiveChapter] = useState<ChapterOption | 'Semua'>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Status UI
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);

  // Modal Tambah / Edit Prompt (CRUD)
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingPromptId, setEditingPromptId] = useState<number | null>(null);
  const [formMethod, setFormMethod] = useState<ResearchMethod>('Kualitatif');
  const [formChapter, setFormChapter] = useState<ChapterOption>('Bab 1');
  const [formTag, setFormTag] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('');
  const [formDesc, setFormDesc] = useState<string>('');
  const [formText, setFormText] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  // Muat data dari localStorage saat pertama kali dibuka
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].method) {
          setPrompts(parsed);
        } else {
          setPrompts(ALL_DEFAULT_PROMPTS);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(ALL_DEFAULT_PROMPTS));
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ALL_DEFAULT_PROMPTS));
      }
    } catch {
      setPrompts(ALL_DEFAULT_PROMPTS);
    }
    setIsHydrated(true);
  }, []);

  // Simpan setiap perubahan ke localStorage & sinkronkan ke Dashboard
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    window.dispatchEvent(new Event('trackripsi:data-updated'));
  }, [prompts, isHydrated]);

  // Helper mutasi state dengan pencatatan history (untuk Undo/Redo)
  const commitChange = (nextPrompts: PromptTemplate[], message?: string) => {
    setHistoryPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), prompts]);
    setHistoryFuture([]);
    setPrompts(nextPrompts);
    if (message) showToast(message);
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [prompts, ...prev]);
    setPrompts(previous);
    showToast('Undo berhasil: kembali ke langkah sebelumnya.');
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev, prompts]);
    setPrompts(next);
    showToast('Redo berhasil: langkah dikembalikan.');
  };

  const handleConfirmReset = () => {
    commitChange(
      ALL_DEFAULT_PROMPTS,
      'Berhasil direset ke 50 prompt Kualitatif & 50 prompt Kuantitatif bawaan.'
    );
    setShowResetModal(false);
  };

  // --- CRUD HANDLERS ---
  const openAddModal = () => {
    setEditingPromptId(null);
    setFormMethod(activeMethod);
    setFormChapter(activeChapter === 'Semua' ? 'Bab 1' : activeChapter);
    setFormTag('#');
    setFormCategory('');
    setFormDesc('');
    setFormText('');
    setIsFormOpen(true);
  };

  const openEditModal = (item: PromptTemplate) => {
    setEditingPromptId(item.id);
    setFormMethod(item.method);
    setFormChapter(item.chapter);
    setFormTag(item.tag);
    setFormCategory(item.category);
    setFormDesc(item.desc);
    setFormText(item.promptText);
    setIsFormOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTag.trim() || !formText.trim()) return;

    const cleanTag = formTag.trim().startsWith('#')
      ? formTag.trim()
      : `#${formTag.trim()}`;

    if (editingPromptId !== null) {
      const updated = prompts.map((item) =>
        item.id === editingPromptId
          ? {
              ...item,
              method: formMethod,
              chapter: formChapter,
              tag: cleanTag,
              category: formCategory.trim() || 'Umum',
              desc: formDesc.trim() || 'Prompt kustom mahasiswa',
              promptText: formText.trim(),
            }
          : item
      );
      commitChange(updated, `Prompt ${cleanTag} berhasil diperbarui.`);
    } else {
      const newPrompt: PromptTemplate = {
        id: Date.now(),
        method: formMethod,
        chapter: formChapter,
        tag: cleanTag,
        category: formCategory.trim() || 'Umum',
        desc: formDesc.trim() || 'Prompt kustom mahasiswa',
        promptText: formText.trim(),
        isDefault: false,
      };
      commitChange([newPrompt, ...prompts], `Prompt ${cleanTag} ditambahkan.`);
      setActiveMethod(formMethod);
    }

    setIsFormOpen(false);
  };

  const handleDeletePrompt = (item: PromptTemplate) => {
    const filtered = prompts.filter((p) => p.id !== item.id);
    commitChange(filtered, `Prompt ${item.tag} dihapus (klik Undo untuk mengembalikan).`);
  };

  const handleCopyPrompt = (item: PromptTemplate) => {
    navigator.clipboard?.writeText(item.promptText);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  // Hitung jumlah per metode & filter tampilan
  const qualitativeCount = useMemo(
    () => prompts.filter((p) => p.method === 'Kualitatif').length,
    [prompts]
  );
  const quantitativeCount = useMemo(
    () => prompts.filter((p) => p.method === 'Kuantitatif').length,
    [prompts]
  );

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prompts.filter((p) => {
      if (p.method !== activeMethod) return false;
      if (activeChapter !== 'Semua' && p.chapter !== activeChapter) return false;
      if (!q) return true;
      return (
        p.tag.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.promptText.toLowerCase().includes(q)
      );
    });
  }, [prompts, activeMethod, activeChapter, searchQuery]);

  return (
    <div className="space-y-6 relative">
      {/* Toast Notifikasi */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modal Konfirmasi Reset Default */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-3.5 mb-4">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Reset Semua Prompt ke Bawaan Awal?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Tindakan ini akan menghapus seluruh perubahan dan mengembalikan tepat{' '}
                  <strong>50 prompt Kualitatif</strong> dan{' '}
                  <strong>50 prompt Kuantitatif</strong> bawaan dari nol. Anda tetap dapat menekan{' '}
                  <strong>Undo</strong> bila berubah pikiran.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ya, Reset ke Default
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Prompt */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                {editingPromptId !== null ? 'Edit Prompt' : 'Tambah Prompt Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Metode Penelitian
                  </label>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value as ResearchMethod)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Kualitatif">Kualitatif</option>
                    <option value="Kuantitatif">Kuantitatif</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Bab</label>
                  <select
                    value={formChapter}
                    onChange={(e) => setFormChapter(e.target.value as ChapterOption)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    {CHAPTER_OPTIONS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Tag Prompt
                  </label>
                  <input
                    type="text"
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    placeholder="#TujuanPenelitian"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    placeholder="Contoh: Rumusan Masalah"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Kegunaan singkat prompt ini..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Isi Teks Prompt
                </label>
                <textarea
                  rows={4}
                  value={formText}
                  onChange={(e) => setFormText(e.target.value)}
                  placeholder="Tulis instruksi prompt etis Anda di sini..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  {editingPromptId !== null ? 'Simpan Perubahan' : 'Tambahkan Prompt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header & Kontrol Undo / Redo / Reset / Tambah */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookMarked className="w-5 h-5 text-amber-500" />
            <h1 className="text-2xl font-bold text-slate-900">Ethical Prompt Library</h1>
          </div>
          <p className="text-sm text-slate-500">
            Kelola prompt etis berdasarkan metode penelitian ({qualitativeCount} Kualitatif •{' '}
            {quantitativeCount} Kuantitatif • Total {prompts.length} Prompt).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyPast.length === 0}
            title="Batalkan langkah terakhir (Undo)"
            className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
              historyPast.length === 0
                ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
            {historyPast.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded bg-slate-100 text-slate-600">
                {historyPast.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={historyFuture.length === 0}
            title="Kembalikan langkah berikutnya (Redo)"
            className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
              historyFuture.length === 0
                ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span>Redo</span>
            {historyFuture.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded bg-slate-100 text-slate-600">
                {historyFuture.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            title="Reset seluruh prompt ke bawaan awal"
            className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Prompt</span>
          </button>
        </div>
      </div>

      {/* Tab Metode Penelitian + Filter Bab + Pencarian */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Tab Kualitatif / Kuantitatif */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl w-fit">
            {(['Kualitatif', 'Kuantitatif'] as ResearchMethod[]).map((method) => {
              const isActive = activeMethod === method;
              const count = method === 'Kualitatif' ? qualitativeCount : quantitativeCount;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setActiveMethod(method)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{method}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      isActive ? 'bg-blue-50 text-blue-600' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Cari prompt ${activeMethod.toLowerCase()}...`}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Filter Per Bab */}
        <div className="flex flex-wrap items-center gap-2">
          {(['Semua', ...CHAPTER_OPTIONS] as (ChapterOption | 'Semua')[]).map((ch) => {
            const isSelected = activeChapter === ch;
            const count = prompts.filter(
              (p) => p.method === activeMethod && (ch === 'Semua' || p.chapter === ch)
            ).length;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => setActiveChapter(ch)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                {ch} <span className="opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Daftar Prompt */}
      {filteredPrompts.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            Tidak ada prompt yang cocok dengan filter saat ini.
          </p>
          <p className="text-xs text-slate-400">
            Ubah kata kunci pencarian, tambah prompt baru, atau klik Reset Default untuk memulihkan prompt bawaan.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredPrompts.map((item) => (
            <div
              key={item.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-300 transition flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {item.chapter}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      {item.category}
                    </span>
                    {!item.isDefault && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                        Custom
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      title="Edit prompt"
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePrompt(item)}
                      title="Hapus prompt"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{item.tag}</h3>
                <p className="text-xs text-slate-500 mt-0.5 mb-3">{item.desc}</p>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-700 leading-relaxed">
                  {item.promptText}
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => handleCopyPrompt(item)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
