// MusicBrainz API cevaplarının tipleri. Sadece uygulamada kullandığımız alanları yazdım, API çok daha fazlasını döndürüyor.
// Alan adları API'deki gibi kaldı ("artist-credit", "life-span" gibi tireli olanlar) çünkü JSON'dan direkt bu isimlerle geliyor.

export interface MBTag {
  name: string;
  count?: number;
}

export interface MBArtistCredit {
  name: string;
  artist?: {
    id: string;
    name: string;
  };
}

export interface MBArtist {
  id: string;
  name: string;
  type?: string; // "Person", "Group" vb.
  country?: string;
  tags?: MBTag[];
  "life-span"?: {
    begin?: string;
    end?: string;
    ended?: boolean;
  };
}

export interface MBRelease {
  id: string;
  title: string;
  date?: string;
  "artist-credit"?: MBArtistCredit[];
  "track-count"?: number;
}

export interface MBRecording {
  id: string;
  title: string;
  length?: number; // milisaniye
  "artist-credit"?: MBArtistCredit[];
  releases?: MBRelease[];
  tags?: MBTag[];
}

// Albüm detayında gelen parça yapısı
export interface MBTrack {
  id: string;
  number?: string;
  position?: number;
  title?: string;
  length?: number;
  recording?: MBRecording;
  "artist-credit"?: MBArtistCredit[];
}

export interface MBMedium {
  tracks?: MBTrack[];
}

// Detay sayfalarında "inc=" ile ek alanlar da geliyor
export interface MBArtistDetail extends MBArtist {
  releases?: MBRelease[];
}

export interface MBReleaseDetail extends MBRelease {
  media?: MBMedium[];
}

// Albüm detay ekranında kullandığımız sadeleştirilmiş parça
export interface AlbumTrack {
  id: string;
  position?: number | string;
  title?: string;
  length: number;
  artistName: string;
}

// Deezer arama cevabı (sadece görsel alanları)
export interface DeezerSearchResponse {
  data?: {
    picture_big?: string;
    picture_medium?: string;
    cover_big?: string;
    cover_medium?: string;
  }[];
}
