export interface ExtractedItem {
  id: string;
  type: 'STATISTIK' | 'SITASI' | 'TAUTAN_DOI';
  value: string;
  sentenceContext: string;
  checks: {
    validasiFakta: boolean;
    cekIntegritas: boolean;
    ujiKritis: boolean;
  };
}

export function parseLLMOutput(rawText: string): {
  sentences: string[];
  extractedItems: ExtractedItem[];
} {
  // 1. Sentence Segmentation
  const sentences = rawText
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const extractedItems: ExtractedItem[] = [];
  let counter = 1;

  // Pola RegEx sesuai Bab Metodologi Proposal
  const citationRegex = /\([A-Za-z\s&.,-]+,\s*(19|20)\d{2}[a-z]?\)/g;
  const numericRegex = /\b\d+([.,]\d+)?%?\b/g;
  const doiUrlRegex = /(https?:\/\/[^\s]+|10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+)/g;

  sentences.forEach((sentence) => {
    // 2a. Ekstraksi Sitasi (Penulis, Tahun)
    const citations = sentence.match(citationRegex) || [];
    citations.forEach((cit) => {
      extractedItems.push({
        id: `item-${counter++}`,
        type: 'SITASI',
        value: cit,
        sentenceContext: sentence,
        checks: { validasiFakta: false, cekIntegritas: false, ujiKritis: false },
      });
    });

    // 2b. Ekstraksi Tautan URL / DOI
    const links = sentence.match(doiUrlRegex) || [];
    links.forEach((link) => {
      extractedItems.push({
        id: `item-${counter++}`,
        type: 'TAUTAN_DOI',
        value: link,
        sentenceContext: sentence,
        checks: { validasiFakta: false, cekIntegritas: false, ujiKritis: false },
      });
    });

    // 2c. Ekstraksi Klaim Numerik & Statistik (abaikan angka tahun di dalam sitasi)
    const sentenceWithoutCitations = sentence.replace(citationRegex, '');
    const numbers = sentenceWithoutCitations.match(numericRegex) || [];
    numbers.forEach((num) => {
      extractedItems.push({
        id: `item-${counter++}`,
        type: 'STATISTIK',
        value: num,
        sentenceContext: sentence,
        checks: { validasiFakta: false, cekIntegritas: false, ujiKritis: false },
      });
    });
  });

  return { sentences, extractedItems };
}