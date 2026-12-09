export interface TestCase {
  args: unknown[];
  expected: unknown;
  description: string;
}

export interface CodingChallenge {
  id: string;
  title: string;
  category: 'Algoritm' | 'Massivlar' | 'Kiberxavfsizlik' | 'Matnlar' | 'Mantiq';
  difficulty: 'oson' | 'orta' | 'qiyin';
  xp: number;
  description: string;
  exampleInput: string;
  exampleOutput: string;
  hint: string;
  functionName: string;
  starterCode: string;
  tests: TestCase[];
}

export const CODING_CHALLENGES: CodingChallenge[] = [
  {
    id: 'ch-1',
    title: 'Juft sonlar yig\'indisi',
    category: 'Massivlar',
    difficulty: 'oson',
    xp: 25,
    description:
      "Berilgan sonlar massividagi barcha juft sonlarning yig'indisini hisoblab qaytaruvchi `juftYigindi(arr)` funksiyasini yozing.",
    exampleInput: '[1, 2, 3, 4, 6]',
    exampleOutput: '12',
    hint: "Massivni aylanib chiqing (for yoki reduce) va har bir element uchun `n % 2 === 0` shartini tekshiring.",
    functionName: 'juftYigindi',
    starterCode: `function juftYigindi(arr) {\n  // Kodingizni shu yerga yozing\n  \n}`,
    tests: [
      { args: [[1, 2, 3, 4, 6]], expected: 12, description: '[1, 2, 3, 4, 6] -> 12' },
      { args: [[1, 3, 5, 7]], expected: 0, description: '[1, 3, 5, 7] -> 0' },
      { args: [[10, 20, -4, 5]], expected: 26, description: '[10, 20, -4, 5] -> 26' },
      { args: [[]], expected: 0, description: '[] -> 0' },
    ],
  },
  {
    id: 'ch-2',
    title: 'Parol kuchliligini tekshirish',
    category: 'Kiberxavfsizlik',
    difficulty: 'orta',
    xp: 35,
    description:
      "Kiberxavfsizlik tizimi uchun `kuchliParolmi(parol)` funksiyasini yozing. Parol kamida 8 ta belgidan iborat bo'lsa, ichida kamida 1 ta raqam va 1 ta katta harf qatnashsa `true`, aks holda `false` qaytarsin.",
    exampleInput: '"Salom2025"',
    exampleOutput: 'true',
    hint: "Parol uzunligini (`parol.length >= 8`), raqam borligini (`/[0-9]/.test(parol)`) va katta harf borligini (`/[A-Z]/.test(parol)`) tekshiring.",
    functionName: 'kuchliParolmi',
    starterCode: `function kuchliParolmi(parol) {\n  // Kamida 8 belgi, 1 raqam va 1 katta harf\n  \n}`,
    tests: [
      { args: ['Salom2025'], expected: true, description: '"Salom2025" -> true' },
      { args: ['salom2025'], expected: false, description: '"salom2025" (katta harf yo\'q) -> false' },
      { args: ['SalomDunyo'], expected: false, description: '"SalomDunyo" (raqam yo\'q) -> false' },
      { args: ['Ab12'], expected: false, description: '"Ab12" (juda qisqa) -> false' },
    ],
  },
  {
    id: 'ch-3',
    title: 'A\'lochi o\'quvchilarni saralash',
    category: 'Massivlar',
    difficulty: 'oson',
    xp: 25,
    description:
      "`alochilarSoni(ballar)` funksiyasini yozing. U baholar massividan 85 va undan yuqori ball olgan o'quvchilar sonini qaytarsin.",
    exampleInput: '[70, 85, 92, 60, 100]',
    exampleOutput: '3',
    hint: "`arr.filter(b => b >= 85).length` usulidan foydalanishingiz mumkin.",
    functionName: 'alochilarSoni',
    starterCode: `function alochilarSoni(ballar) {\n  // 85 va undan yuqori ballar sonini qaytaring\n  \n}`,
    tests: [
      { args: [[70, 85, 92, 60, 100]], expected: 3, description: '[70, 85, 92, 60, 100] -> 3' },
      { args: [[50, 60, 84]], expected: 0, description: '[50, 60, 84] -> 0' },
      { args: [[90, 95, 88]], expected: 3, description: '[90, 95, 88] -> 3' },
    ],
  },
  {
    id: 'ch-4',
    title: 'Palindrom so\'zni aniqlash',
    category: 'Matnlar',
    difficulty: 'oson',
    xp: 30,
    description:
      "Chapdan ham, o'ngdan ham bir xil o'qiladigan so'zlar palindrom deyiladi (masalan: 'non', 'arra', 'Aziza'). Katta-kichik harflarni farqlamasdan tekshiruvchi `palindrommi(soz)` funksiyasini yozing.",
    exampleInput: '"Aziza"',
    exampleOutput: 'true',
    hint: "So'zni kichik harfga o'tkazing (`toLowerCase()`), so'ngra teskarisi (`split('').reverse().join('')`) bilan solishtiring.",
    functionName: 'palindrommi',
    starterCode: `function palindrommi(soz) {\n  // Kodingizni yozing\n  \n}`,
    tests: [
      { args: ['Aziza'], expected: true, description: '"Aziza" -> true' },
      { args: ['arra'], expected: true, description: '"arra" -> true' },
      { args: ['Dasturchi'], expected: false, description: '"Dasturchi" -> false' },
      { args: ['Alla'], expected: true, description: '"Alla" -> true' },
    ],
  },
  {
    id: 'ch-5',
    title: 'Takroriy elementlarni tozalash',
    category: 'Massivlar',
    difficulty: 'orta',
    xp: 35,
    description:
      "Ma'lumotlar bazasidan kelgan massivdagi takroriy qiymatlarni olib tashlab, faqat yagona (unique) elementlardan iborat yangi massiv qaytaruvchi `yagonaElementlar(arr)` funksiyasini yozing.",
    exampleInput: '[1, 2, 2, 3, 4, 4, 5]',
    exampleOutput: '[1, 2, 3, 4, 5]',
    hint: "JavaScript-da `Array.from(new Set(arr))` yoki `[...new Set(arr)]` eng qisqa yechimdir.",
    functionName: 'yagonaElementlar',
    starterCode: `function yagonaElementlar(arr) {\n  // Takroriy qiymatlarni olib tashlang\n  \n}`,
    tests: [
      { args: [[1, 2, 2, 3, 4, 4, 5]], expected: [1, 2, 3, 4, 5], description: '[1,2,2,3,4,4,5] -> [1,2,3,4,5]' },
      { args: [['git', 'docker', 'git']], expected: ['git', 'docker'], description: '["git","docker","git"] -> ["git","docker"]' },
      { args: [[]], expected: [], description: '[] -> []' },
    ],
  },
  {
    id: 'ch-6',
    title: 'HTTP Status Kodi Tahlilchisi',
    category: 'Mantiq',
    difficulty: 'oson',
    xp: 25,
    description:
      "REST API javob kodiga qarab xabar qaytaruvchi `statusXabari(kod)` funksiyasini yozing: `200` -> `'OK'`, `201` -> `'Yaratildi'`, `404` -> `'Topilmadi'`, `500` -> `'Server xatosi'`, boshqa barcha kodlar uchun -> `'Noma\\'lum'`.",
    exampleInput: '404',
    exampleOutput: '"Topilmadi"',
    hint: "`switch (kod)` yoki `if / else if` operatoridan foydalaning.",
    functionName: 'statusXabari',
    starterCode: `function statusXabari(kod) {\n  // 200, 201, 404, 500 kodlarini tekshiring\n  \n}`,
    tests: [
      { args: [200], expected: 'OK', description: '200 -> "OK"' },
      { args: [201], expected: 'Yaratildi', description: '201 -> "Yaratildi"' },
      { args: [404], expected: 'Topilmadi', description: '404 -> "Topilmadi"' },
      { args: [500], expected: 'Server xatosi', description: '500 -> "Server xatosi"' },
      { args: [418], expected: "Noma'lum", description: '418 -> "Noma\'lum"' },
    ],
  },
  {
    id: 'ch-7',
    title: 'Eng katta va eng kichik farqi',
    category: 'Algoritm',
    difficulty: 'orta',
    xp: 35,
    description:
      "Berilgan sonlar massividagi eng katta son bilan eng kichik son o'rtasidagi ayirmani (farqni) topuvchi `farqniTop(arr)` funksiyasini yozing. Massiv bo'sh bo'lsa `0` qaytarsin.",
    exampleInput: '[4, 10, 2, 8]',
    exampleOutput: '8',
    hint: "`Math.max(...arr) - Math.min(...arr)` formulasidan foydalanishingiz mumkin.",
    functionName: 'farqniTop',
    starterCode: `function farqniTop(arr) {\n  // Eng katta va eng kichik element ayirmasi\n  \n}`,
    tests: [
      { args: [[4, 10, 2, 8]], expected: 8, description: '[4, 10, 2, 8] -> 8' },
      { args: [[5, 5, 5]], expected: 0, description: '[5, 5, 5] -> 0' },
      { args: [[-5, 10, 0]], expected: 15, description: '[-5, 10, 0] -> 15' },
      { args: [[]], expected: 0, description: '[] -> 0' },
    ],
  },
  {
    id: 'ch-8',
    title: 'Sezar Shifri (Kriptografiya)',
    category: 'Kiberxavfsizlik',
    difficulty: 'qiyin',
    xp: 50,
    description:
      "Kichik lotin harflaridan iborat matnning har bir harfini alifboda `qadam` ta o'ngga siljitib shifrlovchi `sezarShifri(matn, qadam)` funksiyasini yozing. Bo'shliqlar o'zgarishsiz qolsin.",
    exampleInput: '"abc", 2',
    exampleOutput: '"cde"',
    hint: "Harf kodini `charCodeAt(0)` bilan oling: `((code - 97 + qadam) % 26) + 97`, so'ngra `String.fromCharCode` bilan harfga aylantiring.",
    functionName: 'sezarShifri',
    starterCode: `function sezarShifri(matn, qadam) {\n  // Kichik lotin harflarini qadam ta o'ngga siljiting\n  \n}`,
    tests: [
      { args: ['abc', 2], expected: 'cde', description: '"abc", 2 -> "cde"' },
      { args: ['xyz', 3], expected: 'abc', description: '"xyz", 3 -> "abc"' },
      { args: ['salom it', 1], expected: 'tbmpn ju', description: '"salom it", 1 -> "tbmpn ju"' },
    ],
  },
  {
    id: 'ch-9',
    title: 'Fibonachchi ketma-ketligi',
    category: 'Algoritm',
    difficulty: 'qiyin',
    xp: 45,
    description:
      "Berilgan `n` (n >= 0) tartib raqamiga ko'ra Fibonachchi sonini topuvchi `fib(n)` funksiyasini yozing (`fib(0) = 0`, `fib(1) = 1`, `fib(6) = 8`).",
    exampleInput: '6',
    exampleOutput: '8',
    hint: "Sikldan (a = 0, b = 1) foydalanish rekursiyadan ko'ra tezroq va xavfsizroq ishlaydi.",
    functionName: 'fib',
    starterCode: `function fib(n) {\n  // n-chi Fibonachchi sonini qaytaring\n  \n}`,
    tests: [
      { args: [0], expected: 0, description: 'fib(0) -> 0' },
      { args: [1], expected: 1, description: 'fib(1) -> 1' },
      { args: [6], expected: 8, description: 'fib(6) -> 8' },
      { args: [10], expected: 55, description: 'fib(10) -> 55' },
    ],
  },
  {
    id: 'ch-10',
    title: 'HTML XSS Himoya Tozalagichi',
    category: 'Kiberxavfsizlik',
    difficulty: 'orta',
    xp: 40,
    description:
      "XSS hujumlarining oldini olish uchun matndagi `<` belgisini `&lt;` ga, `>` belgisini esa `&gt;` ga almashtirib qaytaruvchi `xssTozala(matn)` funksiyasini yozing.",
    exampleInput: '"<script>alert(1)</script>"',
    exampleOutput: '"&lt;script&gt;alert(1)&lt;/script&gt;"',
    hint: "`matn.replace(/</g, '&lt;').replace(/>/g, '&gt;')` usulidan foydalaning.",
    functionName: 'xssTozala',
    starterCode: `function xssTozala(matn) {\n  // < va > belgilarini zararsizlantiring\n  \n}`,
    tests: [
      {
        args: ['<script>alert(1)</script>'],
        expected: '&lt;script&gt;alert(1)&lt;/script&gt;',
        description: '<script> -> &lt;script&gt;',
      },
      { args: ['Salom <b>11-A</b>!'], expected: 'Salom &lt;b&gt;11-A&lt;/b&gt;!', description: '<b>11-A</b> -> &lt;b&gt;11-A&lt;/b&gt;' },
      { args: ['Oddiy matn'], expected: 'Oddiy matn', description: 'Oddiy matn -> Oddiy matn' },
    ],
  },
];
