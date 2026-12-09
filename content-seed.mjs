const pair = (en, id) => ({ en, id });

const core = [
  ['hero', '', null,
    ['Explore briquette shapes for your sourcing needs. Contact us to discuss specifications, packaging and export orders.', 'Temukan bentuk briket untuk kebutuhan Anda. Hubungi kami untuk membahas spesifikasi, kemasan, dan pemesanan ekspor.'],
    ['Indonesian coconut charcoal briquettes', 'Briket arang kelapa Indonesia'],
    ['Explore cube, pillow, hollow and cylindrical briquettes. Tell us the shape, volume and destination you need so we can discuss an export quotation.', 'Kenali briket kubus, bantal, batang berlubang, dan silinder. Sampaikan bentuk, volume, dan tujuan pengiriman untuk membahas penawaran ekspor.']],
  ['products', '', null,
    ['Browse by shape and ask us about available specifications.', 'Lihat pilihan berdasarkan bentuk dan tanyakan spesifikasi yang tersedia.'],
    ['Charcoal briquettes by shape', 'Pilihan bentuk briket arang'],
    ['Compare the four shapes below. Use each product’s inquiry link to request its available dimensions, specifications and packaging options.', 'Bandingkan empat bentuk di bawah ini. Gunakan tombol pada tiap produk untuk menanyakan ukuran, spesifikasi, dan opsi kemasan yang tersedia.']],
  ['content', 'about', '11.jpeg',
    ['We handle inquiries for charcoal briquettes from Indonesia.', 'Kami melayani pertanyaan mengenai briket arang dari Indonesia.'],
    ['About NB Coconut Charcoal Indonesia', 'Tentang NB Coconut Charcoal Indonesia'],
    ['NB Coconut Charcoal Indonesia presents Indonesian charcoal briquette options to importers, distributors and wholesale buyers. Our catalog starts with the physical shape so buyers can identify a suitable option and discuss the specifications needed for their market.\n\nFor a first discussion, share how you plan to use the briquettes, the dimensions you need and your estimated order volume. We can then discuss which product and packaging options to include in the quotation.', 'NB Coconut Charcoal Indonesia memperkenalkan pilihan briket arang Indonesia kepada importir, distributor, dan pembeli grosir. Katalog kami dimulai dari bentuk fisik agar buyer mudah memilih produk yang sesuai dan membahas spesifikasi untuk pasarnya.\n\nUntuk diskusi awal, sampaikan penggunaan, dimensi, dan perkiraan volume yang dibutuhkan. Informasi tersebut menjadi dasar pembahasan produk dan kemasan dalam penawaran.']],
  ['content', 'export', '6.jpeg',
    ['Share your quantity, packaging preferences and destination to discuss your order.', 'Sampaikan jumlah, preferensi kemasan, dan tujuan pengiriman untuk membahas pesanan Anda.'],
    ['Packaging and export orders', 'Kemasan dan pemesanan ekspor'],
    ['Share the preferred pack weight, carton requirements and destination port. If you need buyer-branded packaging, include the artwork requirements when asking about availability. The image shows a packaging illustration.\n\nAsk sales to confirm the minimum order, sample availability, lead time, documents and shipping terms for the selected product.', 'Sampaikan berat per kemasan, kebutuhan karton, dan pelabuhan tujuan. Jika membutuhkan kemasan dengan merek sendiri, sertakan persyaratan desain saat menanyakan ketersediaannya. Gambar di halaman ini adalah ilustrasi kemasan.\n\nMinta tim sales mengonfirmasi minimum order, ketersediaan sampel, waktu proses, dokumen, dan ketentuan pengiriman untuk produk yang dipilih.']],
  ['contact', '', null,
    ['Include the briquette shape, estimated quantity and destination.', 'Cantumkan bentuk briket, perkiraan jumlah, dan tujuan pengiriman.'],
    ['Discuss your briquette order', 'Diskusikan kebutuhan briket Anda'],
    ['Contact sales by email or WhatsApp with your company name, desired briquette shape, estimated volume and destination country or port. Add packaging, sample or specification requirements if you already have them.', 'Hubungi tim sales melalui email atau WhatsApp dengan menyertakan nama perusahaan, bentuk briket, perkiraan volume, serta negara atau pelabuhan tujuan. Tambahkan kebutuhan kemasan, sampel, atau spesifikasi jika sudah tersedia.']]
];

const productCopy = [
  ['1.jpeg', ['Cube-shaped charcoal briquettes.', 'Briket arang berbentuk kubus.'],
    ['A cube-profile briquette. Include the target side length and intended use when requesting specifications or a sample.', 'Briket berprofil kubus. Cantumkan panjang sisi dan tujuan penggunaan saat meminta spesifikasi atau sampel.']],
  ['2.jpeg', ['Rounded pillow-shaped briquettes.', 'Briket dengan bentuk bantal membulat.'],
    ['A rounded, pillow-profile briquette. Ask about available dimensions and unit weight for your order.', 'Briket berbentuk bantal dengan sudut membulat. Tanyakan pilihan dimensi dan berat per unit untuk pesanan Anda.']],
  ['3.jpeg', ['Browse the hollow briquette shapes.', 'Lihat pilihan bentuk briket batang berlubang.'],
    ['An elongated briquette with a channel through the centre. Share your preferred cross-section and length to discuss suitable options.', 'Briket berbentuk batang dengan lubang di bagian tengah. Sampaikan bentuk penampang dan panjang yang dibutuhkan untuk membahas pilihan yang sesuai.']],
  ['5.jpeg', ['Solid cylindrical briquettes.', 'Briket berbentuk silinder padat.'],
    ['A solid cylinder-profile briquette. Specify the diameter, length and estimated volume when requesting a quotation.', 'Briket silinder padat. Sertakan diameter, panjang, dan perkiraan volume saat meminta penawaran.']]
];

function content(id, page, title, body) {
  return { id, page, type: 'content', title: pair(...title), body: pair(...body), image: '', layout: 'stack', enabled: true };
}

const extraSections = [
  content('buyers-and-use', 'about', ['Who the catalog is for', 'Untuk siapa katalog ini'],
    ['Importers can use the catalog to start a sourcing discussion. Distributors can ask about packaging and the product formats their customers need. Wholesale buyers can share an estimated volume and expected order frequency.\n\nIf you already use a reference product, provide a photograph and its dimensions so the discussion starts with a clear example.', 'Importir dapat memakai katalog ini untuk memulai diskusi pengadaan. Distributor dapat membahas kemasan dan bentuk produk untuk pelanggannya. Pembeli grosir dapat menyampaikan perkiraan volume dan frekuensi pemesanan.\n\nJika sudah memiliki produk acuan, sertakan foto dan dimensinya agar tim sales memahami kebutuhan Anda.']),
  content('ordering-steps', 'export', ['From inquiry to quotation', 'Dari inquiry hingga penawaran'],
    ['1. Choose a briquette shape and list the dimensions or quality criteria you need.\n2. Share your estimated quantity, packaging requirements and destination.\n3. Ask about samples, minimum order, lead time and available documents.\n4. Review the quotation and confirm what is included before placing an order.', '1. Pilih bentuk briket dan tuliskan dimensi atau kriteria mutu yang dibutuhkan.\n2. Sertakan perkiraan jumlah, kebutuhan kemasan, dan tujuan pengiriman.\n3. Tanyakan sampel, minimum order, waktu proses, dan dokumen yang tersedia.\n4. Tinjau penawaran dan konfirmasi cakupannya sebelum memesan.']),
  content('faq-sample', 'faq', ['Can I request a sample?', 'Apakah saya bisa meminta sampel?'],
    ['Ask sales about sample availability for the shape and dimensions you need. Include the delivery destination so the team can discuss the options.', 'Tanyakan ketersediaan sampel untuk bentuk dan dimensi yang dibutuhkan. Sertakan tujuan pengiriman agar tim dapat membahas pilihannya.']),
  content('faq-moq', 'faq', ['How do I confirm the minimum order?', 'Bagaimana cara mengetahui minimum order?'],
    ['Send the shape, estimated volume and packaging requirements. Ask sales to confirm the minimum order for that combination.', 'Sampaikan bentuk, perkiraan volume, dan kebutuhan kemasan. Minta tim sales mengonfirmasi minimum order untuk kombinasi tersebut.']),
  content('faq-packaging', 'faq', ['Can I ask for buyer-branded packaging?', 'Apakah bisa menanyakan kemasan dengan merek sendiri?'],
    ['Include your artwork, pack weight and labeling requirements in the inquiry. Sales can discuss availability and any applicable conditions.', 'Sertakan desain, berat per kemasan, dan ketentuan label saat mengirim inquiry. Tim sales akan membahas ketersediaan dan persyaratannya.']),
  content('faq-shipping', 'faq', ['What shipping information should I send?', 'Informasi pengiriman apa yang perlu saya kirim?'],
    ['Start with the destination country or port, order volume and delivery timeframe. Ask what shipping terms and documents can be included in the quote.', 'Cantumkan negara atau pelabuhan tujuan, volume pesanan, dan perkiraan waktu pengiriman. Tanyakan ketentuan pengiriman dan dokumen yang dapat dicantumkan dalam penawaran.'])
];

function article(id, image, title, paragraphs) {
  return { id, image, enabled: true, title: pair(...title),
    body: pair(paragraphs.map(([en]) => en).join('\n\n'), paragraphs.map(([, id]) => id).join('\n\n')) };
}

export const buyerArticles = [
  article('briquette-sample-checklist', '11.jpeg',
    ['A buyer’s checklist for evaluating briquette samples', 'Checklist buyer untuk menilai sampel briket'], [
      ['Start with your intended use and write down what you need to compare. Note the shape, dimensions and visible condition of each sample. Label the samples so your observations can be traced back to the correct product.', 'Mulai dari tujuan penggunaan dan catat aspek yang perlu dibandingkan. Periksa bentuk, dimensi, serta kondisi fisik setiap sampel. Beri label agar catatan bisa dikaitkan dengan produk yang tepat.'],
      ['If several people are evaluating samples, agree on the same criteria and use the conditions specified by your buyer or testing provider. Record the results separately from visual impressions.', 'Jika sampel dinilai oleh beberapa orang, sepakati kriteria yang sama dan gunakan kondisi yang ditetapkan buyer atau penyedia pengujian. Pisahkan catatan hasil pemeriksaan dari kesan visual.'],
      ['Send your feedback with the exact shape, target specification and any changes needed. Ask whether the final quotation references the same specification as the sample.', 'Kirim hasil evaluasi beserta bentuk, spesifikasi target, dan perubahan yang dibutuhkan. Tanyakan apakah penawaran akhir mengacu pada spesifikasi yang sama dengan sampel.']
    ]),
  article('briquette-packaging-brief', '6.jpeg',
    ['How to write a briquette packaging brief', 'Cara menyiapkan brief kemasan briket'], [
      ['Start with how the buyer will sell or distribute the product. Define the desired unit weight, the number of units per carton, and whether the packaging needs buyer branding.', 'Mulai dari cara buyer menjual atau mendistribusikan produk. Tentukan berat per unit, jumlah unit dalam satu karton, dan apakah kemasan membutuhkan merek buyer.'],
      ['Separate the artwork requirements from the shipping case requirements. Include required label languages, the artwork file format, and any carton markings your receiving team uses.', 'Pisahkan kebutuhan desain dari kebutuhan karton pengiriman. Cantumkan bahasa label, format file desain, serta penandaan karton yang digunakan tim penerima.'],
      ['Ask sales to confirm which options are available, whether they affect minimum order or lead time, and whether you can review a mockup before confirming the order.', 'Minta tim sales mengonfirmasi opsi yang tersedia, dampaknya terhadap minimum order atau waktu proses, serta apakah contoh desain bisa diperiksa sebelum pesanan disetujui.']
    ]),
  article('compare-export-quotations', '12.jpeg',
    ['Compare export quotations on the same basis', 'Cara membandingkan penawaran ekspor dengan dasar yang sama'], [
      ['Create a simple comparison sheet with product shape, quoted dimensions, quantity, packaging and destination as separate fields. Ask each supplier to quote against the same brief.', 'Buat lembar perbandingan dengan kolom bentuk produk, dimensi, jumlah, kemasan, dan tujuan. Minta setiap pemasok membuat penawaran berdasarkan brief yang sama.'],
      ['Check what the price covers and list any items that still need confirmation. Samples, packaging artwork, freight and documents are useful discussion points when getting an initial quote.', 'Periksa cakupan harga dan catat hal yang masih memerlukan konfirmasi. Sampel, desain kemasan, ongkos kirim, serta dokumen dapat ditanyakan saat meminta penawaran awal.'],
      ['Before committing to a purchase, confirm the delivery terms and responsibilities with the supplier and your logistics team. Keep the approved specifications and the final quote together for future orders.', 'Sebelum menyetujui pembelian, konfirmasikan ketentuan penyerahan dan tanggung jawab masing-masing pihak bersama pemasok serta tim logistik. Simpan spesifikasi yang disetujui bersama penawaran akhir untuk rujukan pemesanan berikutnya.']
    ])
];

const sameCopy = (copy, values) => copy?.en === values[0] && copy?.id === values[1];

export function enrichDraft(data) {
  if (data.contentRevision === 1) return;
  for (const [type, page, photo, before, title, body] of core) {
    const entry = data.sections.find(item => item.type === type && (item.page ?? '') === page && sameCopy(item.body, before));
    if (!entry) continue;
    entry.body = pair(...body);
    const genericTitles = {
      hero: ['Indonesian charcoal briquettes', 'Briket arang Indonesia'],
      products: ['Explore the briquettes', 'Pilihan briket'],
      about: ['About the company', 'Tentang perusahaan'],
      export: ['Packaging and export', 'Kemasan dan ekspor'],
      contact: ['Tell us what you need', 'Ceritakan kebutuhan Anda']
    };
    if (sameCopy(entry.title, genericTitles[page || type])) entry.title = pair(...title);
    if (photo && !entry.image && data.photos.includes(photo)) entry.image = photo;
  }
  for (const [photo, before, body] of productCopy) {
    const entry = data.products.find(item => item.image === photo && sameCopy(item.body, before));
    if (entry) entry.body = pair(...body);
  }
  for (const item of extraSections) {
    if (!data.sections.some(entry => entry.id === item.id)) data.sections.push(structuredClone(item));
  }
  for (const item of [...buyerArticles].reverse()) {
    if (!data.articles.some(entry => entry.id === item.id)) {
      data.articles.unshift({ ...structuredClone(item), image: data.photos.includes(item.image) ? item.image : '' });
    }
  }
  data.contentRevision = 1;
}


