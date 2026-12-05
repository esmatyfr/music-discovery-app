import {formatDuration,escapeSearchQuery,getCoverUrl,getArtistName,formatArtistType,safeMusicBrainzFetch,searchAllMusic} from "../api/client";

// Gerçek ağa çıkmamak için fetch'i sahte bir fonksiyonla değiştiriyoruz
const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

const jsonResponse = (status: number, body: object = {}) =>
  ({ status, ok: status >= 200 && status < 300, json: async () => body } as Response);

beforeEach(() => {
  mockFetch.mockReset();
  jest.useFakeTimers(); // kuyruktaki 1,1 sn bekleme gibi süreleri beklemeden ileri sarıyoruz
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("yardımcı fonksiyonlar", () => {
  test("formatDuration milisaniyeyi dakika:saniye yapar", () => {
    expect(formatDuration(215000)).toBe("3:35");
    expect(formatDuration(61000)).toBe("1:01");
    expect(formatDuration(undefined)).toBe("0:00");
  });

  test("escapeSearchQuery özel karakterlerin başına \\ koyar", () => {
    expect(escapeSearchQuery("AC/DC")).toBe("AC\\/DC");
    expect(escapeSearchQuery("Live: 1999")).toBe("Live\\: 1999");
    expect(escapeSearchQuery("Tarkan")).toBe("Tarkan");
  });

  test("getCoverUrl id yoksa undefined döner", () => {
    expect(getCoverUrl("abc")).toBe("https://coverartarchive.org/release/abc/front-250");
    expect(getCoverUrl(undefined)).toBeUndefined();
  });

  test("getArtistName artist-credit listesinden adı alır", () => {
    expect(getArtistName([{ name: "Sezen Aksu" }])).toBe("Sezen Aksu");
    expect(getArtistName(undefined)).toBe("Bilinmeyen Sanatçı");
    expect(getArtistName([], "Sanatçı")).toBe("Sanatçı");
  });

  test("formatArtistType sanatçı tipini Türkçe yapar", () => {
    expect(formatArtistType("Group")).toBe("GRUP");
    expect(formatArtistType("Person")).toBe("SOLO SANATÇI");
    expect(formatArtistType(undefined)).toBe("SANATÇI");
  });
});

describe("safeMusicBrainzFetch", () => {
  test("503 gelirse bekleyip tekrar dener", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse(503))
      .mockResolvedValueOnce(jsonResponse(200));

    const promise = safeMusicBrainzFetch("https://musicbrainz.org/test");
    await jest.advanceTimersByTimeAsync(1100); // kuyruk beklemesi -> 1. istek (503)
    await jest.advanceTimersByTimeAsync(2000); // 1. tekrar bekleme -> 2. istek (200)

    const res = await promise;
    expect(res.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  test("en fazla 2 kez tekrar dener, sonra 503 cevabını döndürür", async () => {
    mockFetch.mockResolvedValue(jsonResponse(503));

    const promise = safeMusicBrainzFetch("https://musicbrainz.org/test");
    await jest.advanceTimersByTimeAsync(1100 + 2000 + 4000);

    const res = await promise;
    expect(res.status).toBe(503);
    expect(mockFetch).toHaveBeenCalledTimes(3); // ilk istek + 2 tekrar
  });
});

describe("searchAllMusic", () => {
  test("istekler başarısız olursa hata fırlatır (Sonuç bulunamadı demez)", async () => {
    mockFetch.mockRejectedValue(new Error("Network request failed"));

    // Hatayı yakalayıp değer olarak alıyoruz, sonra zamanı ileri sarıp kontrol ediyoruz
    const promise = searchAllMusic("tarkan").catch((error: Error) => error);
    await jest.advanceTimersByTimeAsync(1100 * 3);

    const result = await promise;
    expect(result).toBeInstanceOf(Error);
    expect((result as Error).message).toContain("Arama yapılamadı");
  });

  test("biri başarısız olsa bile diğer sonuçları döndürür", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse(200, { artists: [{ id: "1", name: "Tarkan" }] }))
      .mockRejectedValueOnce(new Error("Network request failed"))
      .mockResolvedValueOnce(jsonResponse(200, { recordings: [] }));

    const promise = searchAllMusic("tarkan");
    await jest.advanceTimersByTimeAsync(1100 * 3);

    const results = await promise;
    expect(results.artists).toHaveLength(1);
    expect(results.albums).toEqual([]);
  });
});
