# SoundScape — Müzik Keşif Uygulaması

MusicBrainz verileriyle sanatçı, albüm ve şarkı keşfetmeye yarayan bir React Native mobil uygulaması. Staj döneminde geliştirdim.

**Teknolojiler:** React Native 0.87, TypeScript, React Navigation (Native Stack + Bottom Tabs), Context API, AsyncStorage, Jest

**Kullanılan API'ler:** [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) (sanatçı, albüm, şarkı bilgileri ve arama), [Cover Art Archive](https://musicbrainz.org/doc/Cover_Art_Archive/API) (albüm kapakları), [Deezer](https://developers.deezer.com/api) (sanatçı fotoğrafları)

## Ekran görüntüleri

<p align="center">
  <img src="screenshots/ana-sayfa.png" width="240" alt="Ana sayfa" />
  <img src="screenshots/sanatci-detay.png" width="240" alt="Sanatçı detayı" />
  <img src="screenshots/arama.png" width="240" alt="Arama sonuçları" />
</p>

<p align="center">
  <img src="screenshots/uygulama.gif" width="270" alt="Uygulama kullanımı (hızlandırılmış)" />
  <br />
  <em>Ana sayfa → albüm detayı ve favoriye ekleme → sanatçı detayı → arama → favoriler (2,5× hızlandırılmış)</em>
</p>

## Özellikler

- **Ana sayfa:** Rock etiketli popüler sanatçı, albüm ve şarkı listeleri; son görüntülenenler
- **Tümünü Gör sayfaları:** Aşağı kaydırdıkça yeni sayfa yükleyen (sonsuz kaydırma) sanatçı, albüm ve şarkı listeleri
- **Arama:** Sanatçı, albüm ve şarkıları tek aramada getirir; sonuçlar *Tümü / Sanatçılar / Albümler / Şarkılar* sekmelerinde ayrılır
- **Detay sayfaları:**
  - Sanatçı: ülke, tip, aktif yıllar, etiketler, albümler ve şarkılar
  - Albüm: kapak, çıkış yılı, şarkı sayısı, toplam süre ve parça listesi
  - Şarkı: albüm, süre, çıkış tarihi ve tür
- **Favoriler:** Sanatçı, albüm ve şarkılar favorilere eklenebilir, türe göre filtrelenir; cihazda kalıcı olarak saklanır
- **Son görüntülenenler:** En fazla 20 öğe; aynı öğe tekrar açılınca listenin başına taşınır
- **Çevrimdışı kullanım:** İnternet yokken ana sayfa listeleri son kaydedilen verilerle gösterilir
- Yükleniyor, hata (Tekrar Dene) ve boş durum ekranları

## Teknik notlar

- **İstek kuyruğu:** MusicBrainz saniyede 1 istek kuralı koyuyor. Tüm istekler bir Promise zincirine eklenip aralarında 1,1 saniye bırakılarak gönderiliyor (`safeMusicBrainzFetch`). Sunucu yine de 503 dönerse istek 2 ve 4 saniye beklenerek en fazla 2 kez tekrar deneniyor; 10 saniyede cevap gelmeyen istek iptal ediliyor.
- **Önce önbellek, sonra ağ:** Ana sayfa açılınca AsyncStorage'daki son veriler hemen gösteriliyor, ardından API'den güncel veri çekilip hem ekrana hem depoya yazılıyor.
- **Görsel yedekleri:** Kapak veya sanatçı fotoğrafı yoksa ya da yüklenemezse boş alan yerine yer tutucu gösteriliyor. Albüm kapakları API'ye ayrı istek atmadan, doğrudan Cover Art Archive adresiyle yükleniyor.
- **Sayfalama:** `FlatList` + `offset` ile yapılıyor; aynı anda ikinci istek atılması ve aynı öğenin listeye iki kez eklenmesi engelleniyor.
- **Arama:** Kullanıcının yazdığı metin URL'ye uygun hale getiriliyor ve MusicBrainz arama dilindeki özel karakterler kaçırılıyor. Üç arama `Promise.allSettled` ile paralel yapılıyor; biri başarısız olsa bile diğer sonuçlar gösteriliyor, hepsi başarısız olursa hata ekranı çıkıyor.
- **Durum yönetimi:** Favoriler ve son görüntülenenler `MusicContext` (Context API) üzerinden tüm ekranlarla paylaşılıyor.
- **Tip güvenliği:** MusicBrainz cevapları için tipler (`api/types.ts`) ve gezinme parametreleri için `RootStackParamList` tanımlı; yanlış ekran adı veya eksik parametre derleme sırasında yakalanıyor.
- **Testler:** API katmanı için Jest birim testleri (süre biçimi, arama metni, 503'te tekrar deneme, arama hata durumu).

## Proje yapısı

```
api/            MusicBrainz / Deezer istekleri ve API tipleri
components/     Tekrar kullanılan kartlar, görseller, arama çubuğu, durum ekranı
constants/      Tema (renkler, boşluklar)
navigation/     Stack + alt menü ve gezinme tipleri
screens/        Ekranlar
storage/        AsyncStorage işlemleri ve MusicContext
__tests__/      Jest testleri
```

## Kurulum

Gerekenler: Node.js 22.11 veya üstü, JDK 17, Android Studio (Android SDK ve bir emülatör ya da USB hata ayıklaması açık bir Android telefon). Ayrıntılı ortam kurulumu için: [React Native — Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment)

```bash
npm install
npm start          # Metro'yu başlatır
npm run android    # Ayrı bir terminalde: uygulamayı emülatöre / telefona kurar
```

Diğer komutlar:

```bash
npm test           # Jest testleri
npm run lint       # ESLint
```
