import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Package, Truck, MapPin, MessageCircle, CreditCard } from 'lucide-react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      category: 'Cara Belanja',
      icon: <Package size={20} />,
      items: [
        {
          q: 'Bagaimana cara membeli produk di Kriya-Quest?',
          a: 'Belanja di Kriya-Quest dilakukan melalui game mobile. Kunjungi toko kerajinan dalam game, pilih produk yang ingin dibeli, lalu lakukan pembayaran dalam game. Setelah itu, Anda akan mendapatkan notifikasi untuk konfirmasi pengiriman di website ini.'
        },
        {
          q: 'Apa itu Game-Commerce?',
          a: 'Game-Commerce adalah konsep belanja sambil bermain. Anda dapat menjelajahi peta Bandar Lampung dalam game, menemukan toko-toko kerajinan lokal, dan membeli produk asli dari perajin UMKM langsung dari dalam game. Produk yang Anda beli akan dikirim ke alamat Anda di dunia nyata!'
        },
        {
          q: 'Kenapa saya harus konfirmasi di website setelah beli di game?',
          a: 'Konfirmasi di website diperlukan agar Anda dapat memilih alamat pengiriman yang tepat dan metode pengiriman (kurir atau pickup sendiri). Ini memastikan produk sampai ke tangan Anda dengan aman.'
        }
      ]
    },
    {
      category: 'Pembayaran',
      icon: <CreditCard size={20} />,
      items: [
        {
          q: 'Metode pembayaran apa saja yang tersedia?',
          a: 'Pembayaran dilakukan melalui sistem in-game currency atau virtual payment dalam game Kriya-Quest. Setelah konfirmasi pengiriman, perajin akan menerima notifikasi pesanan Anda.'
        },
        {
          q: 'Apakah pembayaran aman?',
          a: 'Ya, semua transaksi dienkripsi dan aman. Sistem game telah terintegrasi dengan backend yang sama dengan website ini, memastikan data pesanan Anda tersinkronisasi dengan baik.'
        }
      ]
    },
    {
      category: 'Pengiriman',
      icon: <Truck size={20} />,
      items: [
        {
          q: 'Berapa lama waktu pengiriman?',
          a: 'Waktu pengiriman bervariasi tergantung metode yang Anda pilih:\n• Kurir JNE/JNT/SiCepat: 2-3 hari kerja dalam kota Bandar Lampung\n• Pickup sendiri: Bisa diambil setelah perajin konfirmasi (biasanya 1-2 hari untuk persiapan)'
        },
        {
          q: 'Apakah ada biaya pengiriman?',
          a: 'Biaya pengiriman sudah termasuk dalam harga yang Anda bayar di game. Untuk pickup sendiri, tidak ada biaya pengiriman tambahan.'
        },
        {
          q: 'Bagaimana cara melacak pesanan saya?',
          a: 'Setelah perajin mengirim produk, Anda akan mendapatkan nomor resi melalui WhatsApp dan bisa melihatnya di halaman "Pesanan Saya". Gunakan nomor resi tersebut untuk tracking di website kurir.'
        },
        {
          q: 'Apa itu metode Pickup?',
          a: 'Pickup adalah opsi dimana Anda mengambil produk langsung ke toko perajin. Lokasi toko perajin bisa Anda lihat di peta dalam game. Pilih opsi ini jika Anda ingin menghemat waktu dan bertemu langsung dengan perajin!'
        }
      ]
    },
    {
      category: 'Lokasi Toko',
      icon: <MapPin size={20} />,
      items: [
        {
          q: 'Bagaimana cara menemukan toko di game?',
          a: 'Buka peta dalam game Kriya-Quest, Anda akan melihat pin-pin lokasi toko kerajinan yang tersebar di Bandar Lampung. Tap pada pin untuk melihat detail toko, produk yang dijual, dan ulasan pembeli lain. Anda bisa berjalan ke toko tersebut dalam game untuk berbelanja!'
        },
        {
          q: 'Apakah lokasi toko di game adalah lokasi asli?',
          a: 'Ya! Semua toko dalam game menggunakan koordinat GPS asli dari lokasi perajin UMKM di Bandar Lampung. Ini memudahkan Anda untuk menemukan toko secara fisik jika ingin pickup atau berkunjung langsung.'
        }
      ]
    },
    {
      category: 'Akun & Bantuan',
      icon: <MessageCircle size={20} />,
      items: [
        {
          q: 'Bagaimana cara mengubah alamat pengiriman?',
          a: 'Masuk ke halaman "Profil Saya", scroll ke bagian "Alamat Tersimpan", lalu klik tombol "Tambah Alamat" atau edit alamat yang sudah ada. Anda bisa menyimpan beberapa alamat dan menandai satu sebagai default.'
        },
        {
          q: 'Saya lupa password, bagaimana cara reset?',
          a: 'Klik "Lupa Password" di halaman login, masukkan email Anda, dan kami akan mengirimkan link reset password ke email tersebut.'
        },
        {
          q: 'Bagaimana cara menghubungi perajin?',
          a: 'Setelah memesan produk, Anda akan mendapatkan notifikasi WhatsApp dengan nomor kontak perajin. Anda bisa menghubungi langsung via WhatsApp untuk bertanya tentang pesanan atau produk.'
        },
        {
          q: 'Bagaimana jika produk rusak atau tidak sesuai?',
          a: 'Hubungi perajin melalui WhatsApp sesegera mungkin. Perajin kami berkomitmen untuk memberikan produk berkualitas dan akan membantu menyelesaikan masalah dengan refund atau penggantian produk.'
        },
        {
          q: 'Apakah saya bisa membatalkan pesanan?',
          a: 'Pesanan hanya bisa dibatalkan sebelum Anda konfirmasi pengiriman di website. Setelah konfirmasi, pesanan akan langsung diproses oleh perajin. Jika sudah terlanjur konfirmasi, hubungi perajin via WhatsApp untuk negosiasi pembatalan.'
        }
      ]
    }
  ];

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <HelpCircle className="text-primary" size={28} />
          Frequently Asked Questions
        </h1>
        <p className="text-gray-500">Jawaban untuk pertanyaan yang sering ditanyakan</p>
      </div>

      <div className="space-y-6">
        {faqs.map((category, catIndex) => (
          <div key={catIndex} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-primary">{category.icon}</div>
              <h2 className="text-xl font-bold text-gray-900">{category.category}</h2>
            </div>
            
            <div className="space-y-2">
              {category.items.map((faq, faqIndex) => {
                const globalIndex = `${catIndex}-${faqIndex}`;
                const isOpen = openIndex === globalIndex;
                
                return (
                  <div key={faqIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleAccordion(globalIndex)}
                      className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                      <ChevronDown 
                        size={20} 
                        className={`text-gray-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    
                    {isOpen && (
                      <div className="px-4 pb-4 text-gray-600 leading-relaxed whitespace-pre-line border-t border-gray-100 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Contact Section */}
      <div className="mt-8 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl border border-primary/20 p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Masih ada pertanyaan?</h3>
            <p className="text-gray-600">Hubungi customer service kami melalui WhatsApp</p>
          </div>
          <a
            href="https://wa.me/6281234567890?text=Halo%20Kriya-Quest%2C%20saya%20butuh%20bantuan"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            <MessageCircle size={20} />
            Chat WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
