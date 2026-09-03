<div align="center">

# 🎵 SoundScape — Müzik Keşif Uygulaması

<p align="center">
  <strong>MusicBrainz & Deezer API tabanlı, çevrimdışı önbellekleme destekli React Native mobil keşif platformu</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.7x-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Storage-AsyncStorage-blueviolet?style=for-the-badge" alt="AsyncStorage" />
  <img src="https://img.shields.io/badge/Status-Completed-success?style=for-the-badge" alt="Status" />
</p>

</div>

---

## 📌 Proje Özeti

**SoundScape**, kullanıcıların geniş bir müzik veritabanında sanatçıları, albümleri ve parçaları keşfetmelerini sağlayan modern bir mobil uygulamadır.

MusicBrainz'in zengin metadata yapısı, Cover Art Archive'ın yüksek çözünürlüklü albüm kapakları ve Deezer API'nin sanatçı avatarları tek bir çatı altında birleştirilmiştir. Uygulama, katı API hız limitlerini (Rate Limit - 503) aşmak için özel bir **asenkron istek kuyruğu** ve bağlantı kopsa bile kesintisiz deneyim sunan **çevrimdışı (offline) önbellekleme** mimarisi kullanır.

---

## ✨ Özellikler

* **Akıllı Keşif (Home):** Popüler ve rock türünde öne çıkan dinamik sanatçı, albüm ve şarkı akışı.
* **Kategorik Arama (Search):**
  * *Tümü, Sanatçılar, Albümler ve Şarkılar* sekmeleriyle ayrıştırılmış sonuçlar.
  * Fazladan istek atılmasını engelleyen `useDebounce` gecikme kontrolü.
* **Kapsamlı Detay Sayfaları:**
  * **Sanatçı:** Köken, aktiflik yılları, müzik türleri, diskografi ve popüler parçalar.
  * **Albüm:** Büyük albüm kapağı, yayın yılı, toplam süre ve sıralı şarkı listesi.
  * **Şarkı:** Süre, parça detayları ve ait olduğu albüm bağlantısı.
* **Yerel Depolama & Kalıcılık:**
  * **Favoriler:** Tek dokunuşla cihaz hafızasına kalıcı olarak kaydedilen içerikler.
  * **Son Görüntülenenler (Recently Viewed):** Çift kayıt oluşturmayan, son gezilenleri en başa taşıyan akıllı geçmiş.
* **Offline First (Çevrimdışı Mod):** İnternet bağlantısı koptuğunda depodaki (AsyncStorage) verileri ekrana basarak kullanıcıyı boş ekranda bırakmayan önbellek sistemi.
* **Defensive UI:** Kırık görsel linkleri için otomatik placeholder ve dinamik durum ekranları (*Loading*, *Error*, *Empty State*).

---

## 🛠️ Teknoloji Yığını

* **Çekirdek:** React Native, TypeScript
* **Navigasyon:** React Navigation (Native Stack & Bottom Tabs)
* **Durum Yönetimi (State):** React Context API (`MusicContext`)
* **Yerel Veri Saklama:** `@react-native-async-storage/async-storage`
* **Tasarım & UI:** `react-native-linear-gradient`, `@react-native-vector-icons/feather`, `react-native-safe-area-context`

---

## 🌐 Kullanılan API'ler

1. **[MusicBrainz Web Service (v2)](https://musicbrainz.org/doc/MusicBrainz_API):** Sanatçı, albüm, şarkı metadata'sı ve arama altyapısı.
2. **[Cover Art Archive API](https://musicbrainz.org/doc/Cover_Art_Archive/API):** Orijinal albüm kapak görselleri.
3. **[Deezer API](https://developers.deezer.com/api):** Sanatçı profil fotoğrafları ve görsel fallback desteği.

> **API Limit Yönetimi:** MusicBrainz'in *1 istek/saniye* kuralı gereği, ardışık isteklerin sunucu tarafından engellenmemesi için özel bir kuyruk mekanizması (`safeMusicBrainzFetch`) uygulanmıştır.

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel makinenizde çalıştırmak için:

### 1. Bağımlılıkları Yükleyin
```bash
npm install