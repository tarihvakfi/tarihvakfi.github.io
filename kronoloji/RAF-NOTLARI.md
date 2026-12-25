# Kronoloji sitesi: "Otuz beş yıl, bir rafta"

Menüde dört sayfa var:

- `index.html`: **Kronoloji**, sitenin ön sayfası. Yıllar raftaki ciltler olarak; seçilen
  yılın kayıtları çizimleriyle, "Bugün, geçmiş yıllarda" ve "Yedi dönemden yedi iz".
- `archive.html`: **Arşiv**. Arama, süzme ve atıf; kartlarda
  kaydın çizimi görünür.
- `dashboard.html`: **Görsel Özet**. Faaliyet sayıları ve grafikler.
- `about.html`: **Hakkında**. Kronolojinin nasıl hazırlandığı, sitenin kullanımı, kayıtların
  nasıl okunacağı, katkı verenler ve katkı çağrısı. Metin sayfanın içindedir; cümlelerdeki
  sayılar (kayıt, faaliyet, tarih kesinliği) ve kod tablosu ziyaretçinin o an gördüğü
  veriden hesaplanır (`site.js`: `initAbout`), elle güncellenmez.

Menüde olmayan iki sayfa, kayıtlardan açılır:

- `item.html`: Kayıt sayfası (paylaşılan bağlantılar ve atıflar buraya gelir). Kaydın
  büyük çizimi ve "yılını rafta açın" bağlantısı eklendi.
- `contribute.html`: Düzeltme formu. Bir kayıttan gelindiyse o kaydın çizimi formun
  başında görünür. Ayrıca her sayfanın altından erişilir.

`timeline.html` artık `index.html`'e yönlendirir; eski bağlantılardaki arama (`?q=`),
tür (`?kind=`), dönem (`?period=`) ve yıl/kayıt (`#y1996`, `#TV00019`) korunur.

Arşiv, görsel özet, kayıt sayfası ve düzeltme formu `site.js` ile
çalışmaya devam eder: düzenlenebilir site metinleri ("Site Metinleri" sekmesi),
süzgeçler, sayfalama, atıf kopyalama, düzeltme gönderimi ve canlı veri yenilemesi
değişmedi. Bu sayfalarda yalnızca başlık ve görünüm değişti; içerik alanlarının
kimlikleri (`id`) ve `data-content` anahtarları korundu. Ön sayfanın metinleri de
"Site Metinleri"nden değiştirilebilir: `raf.hero.title`, `raf.hero.lead`,
`raf.search.placeholder`, `raf.eras.title`, `raf.eras.lead`, `raf.footer.note`.
Menü adları her sayfada `nav.timeline`, `nav.archive`, `nav.dashboard`, `nav.about`
anahtarlarından gelir.

"Site Metinleri" sekmesindeki bir hücre, sayfadaki varsayılan metnin yerini alır. Varsayılanı
değişen bir metnin eski hâli sekmede duruyorsa sayfa eski cümleyi göstermesin diye `site.js`
içindeki `LEGACY_CONTENT_GUARDS` listesi o eski cümleyi yok sayar; hücre yeniden yazılırsa
yeni metin geçerli olur. Adı değişen alanlar (ör. "Kaynak" yerine "Çalışma tablosundaki
yeri") yeni anahtar kullanır; desteklenen anahtarların listesi `assets/data/site_content.json`.

## Dosyalar

| Dosya | Durum |
|---|---|
| `index.html` | Yeniden yazıldı: Kronoloji artık ön sayfa |
| `timeline.html` | `index.html`'e yönlendirme |
| `archive.html`, `dashboard.html`, `item.html`, `contribute.html` | Başlık, stil ve betik bağlantıları değişti; içerik aynı |
| `assets/css/raf.css` | Yeni: ortak görünüm, çizimler, Kronoloji sayfası |
| `assets/css/raf-pages.css` | Yeni: `site.js` sayfalarının yeni görünümü |
| `assets/js/raf-art.js` | Yeni: çizimler ve veri temizliği (tüm sayfalar kullanır) |
| `assets/js/raf.js` | Yeni: Kronoloji (ön sayfa) |
| `assets/js/raf-enhance.js` | Yeni: arşiv, kayıt ve düzeltme sayfalarına çizim ekler |
| `assets/img/kayitlar/` | Yeni klasör (kayıt görselleri için) |
| `assets/img/onizleme.png` | Bağlantı paylaşıldığında görünen ön izleme görseli (`og:image`) |
| `apps-script/ChronologyPublicApi.gs` | Değişti (isteğe bağlı görsel sütunları) |

`site.js`, `config.js`, `editorial.js`, `style.css` ve veri dosyalarına dokunulmadı
(sonradan `site.js`'e yalnızca bir eski metin koruması eklendi; bkz. "Düzeltme formu").
`editorial.js`, `editorial.css` ve `assets/img/archive-collage.png`, `archive-themes.png`
artık hiçbir sayfada kullanılmıyor; istenirse silinebilir.

## Düzeltme formu

`contribute.html` iki sütundur: solda form (masadaki tek kâğıt), sağda form hakkındaki
notlar ("Öneri Formu", "E-posta ile Bildir", süreç notu). 900 pikselden dar ekranlarda
notlar formun altına iner.

- Alanların kimlikleri (`id`), adları (`name`) ve `data-content` anahtarları değişmedi;
  `site.js` ve Apps Script aynı alanları okur. Yalnızca sıra değişti: iletişim alanları
  (ad soyad, e-posta, not) formun sonunda bir arada durur.
- Kayıttan gelindiğinde (`?id=…`) `raf-enhance.js` kaydın çizimini formun içindeki boş
  `.contribute-intro` kutusuna ekler; kutu boşken görünmez.
- "Eksik kayıt (ekleme)" konusu seçildiğinde kayıt no zorunlu olmaktan çıkar (yeni bir kayıt
  önerisinin numarası olmaz). "Kaydın çıkarılması" ve bu konu, sunucuya öteki konular gibi
  `topics` alanında gider; Apps Script'te değişiklik gerekmez.
- Adının "düzelten" ya da "katkıda bulunan" olarak paylaşılmasını isteyen, adını yazıp bunu
  "Not" alanında belirtir (Hakkında sayfası ve formdaki açıklama böyle söyler); bunun için
  ayrı bir alan ya da sunucu değişikliği yoktur.
- Görünüm `raf-pages.css` içindeki "correction form" bölümündedir. `style.css`'teki eski
  form kuralları hâlâ yüklendiği için orada ayarlanan her şey bu bölümde yeniden tanımlanır.
  Alan çerçevesi ve dolguları `--field-line`, `--field` ve `--sheet-tint` değişkenlerinden
  gelir; açık ve koyu tema için ayrı değerleri vardır.
- "Site Metinleri" sekmesinde `contribute.form.text` için duran eski cümle ("Google Form
  bağlantısı kesinleştiğinde…") `site.js` içindeki `LEGACY_CONTENT_GUARDS` listesiyle yok
  sayılır; sayfa güncel varsayılan metni gösterir. Hücre güncellenirse yeni metin geçerli olur.

## Kayıt, faaliyet, tarih kesinliği

Bu üç kavram her sayfada aynı adla geçer. Tarih kesinliği, inceleme ve arama kuralları
`raf-art.js` (ön sayfa) ve `site.js` (öteki sayfalar) içinde ayrı ayrı ama aynı biçimde
yazılıdır; birini değiştiren ötekini de değiştirmelidir. Ziyaretçiye anlatımı `about.html`
içindedir.

- **Kayıt ve faaliyet.** Editörler birçok etkinliği özetleyen bir satırı, özetlediği etkinlik
  sayısı kadar tekrar eder; her satırın kendi faaliyet kodu vardır ("…Toplam 129 Etkinlik…"
  129 satırdır). Aynı yıl, tarih ve metni taşıyan satırlar tek **kayıt** olarak listelenir
  (ön sayfa, Arşiv, Görsel Özet tablosu) ve kaç **faaliyet** olduğu yanında yazar. Sayılar
  (Görsel Özet) faaliyetleri, yani tablo satırlarını sayar. Hangi satırların tek kayıt
  olduğuna tek bir yerde karar verilir: `raf-art.js` içindeki `recordKey` (yıl, gösterilen
  tarih ve metnin tamamı); `site.js` aynı anahtarı oradan alır.
- **Uzun metinler.** Sunucunun `title` alanı 140 karakterde kesilir. Sayfalar kesik başlığı
  değil metnin tamamını gösterir (`site.js`: `titleParts`); uzun metin kayıt sayfasında ve
  kayıt penceresinde daha küçük başlık boyutuyla, bir kez yazılır. Kısaltılmış biçim
  yalnızca tablo satırında, atıfta ve tarayıcı sekmesinde kullanılır.
- **Tarih kesinliği.** `start_date` doluysa "Tam tarihli"; değilse tarihte ay adı varsa "Ay ve
  yıl belli"; o da yoksa "Tarihi yaklaşık" (tarih "yaklaşık" sözüyle yazılır, çizime sarı
  "tarihi?" notu iliştirilir). Tablonun `verified` durumu yalnızca "tam tarihi var ve işaret
  konmamış" demek olduğu için "Kaynaklarla doğrulandı" diye gösterilmez.
- **İnceleme.** `needs_review` (kodu boş, yılı dönem dışı ya da editörün soru işareti
  koyduğu satır) ayrı bir bilgidir: "Editör incelemesi bekliyor". Ay ve yılı belli bir tarih
  inceleme bekleyen bir kayıt sayılmaz.
- **Çalışma tablosundaki yeri.** `source_cell` (ör. D234) bir kaynak değil, satırın tablodaki
  hücresidir; satır eklendikçe değişir. Kayıt sayfasında bu adla gösterilir, atıfta yer
  almaz. Atıf kalıcı kayıt numarasını verir.
- **Arama.** Yazılan sözcüklerin hepsi aranır; tırnak içindekiler birlikte aranır. Büyük-küçük
  harf, Türkçe harfler (ı/i, ö/o…) ve kıvrık tırnaklar eşlenir. Arşiv ve Görsel Özet'te arama
  ile süzgeçler, ön sayfada arama ile tür seçimi sayfanın adresine yazılır (`?q=…&kind=…`).
- **Faaliyet adları.** Grafik ve süzgeçte bir faaliyet türü, kodunun kökünden (KON, KON_ANK →
  "Konferans / söyleşi") tek adla anılır.

## Veri

Sayfa, sitenin geri kalanıyla aynı kaynakları okur: önce
`assets/data/chronology_snapshot.json` (canlı verinin kopyası), o boşsa
`assets/data/chronology_public.json`; ardından arka planda `config.js` içindeki
canlı Apps Script adresi. Sütunlar ada göre okunur; editörlerin satır ve sütun
eklemesi, silmesi sayfayı bozmaz.

`chronology_snapshot.json` depoda bilerek boştur. Saatlik yayın sırasında
`tools/refresh_chronology_snapshot.mjs` canlı veriyi indirip bu dosyaya yazar; dosya
depoya işlenmez. Böylece kayıt sayfası, birkaç saniye süren canlı yanıtı beklemeden
açılır. Canlı uç yanıt vermezse boş dosya yayımlanır ve sayfalar eskisi gibi canlı
veriyi bekler. `chronology_public.json` silinmemeli: eski kayıt kimliklerini (TV00021)
bugünkü kayıtlara eşleyen tablo odur.

Yayına çıkmadan önce sayfada şu temizlik yapılır (kaynak tablo değişmez):

- Aynı etkinlik her türü için ayrı satıra girildiyse (aynı yıl, tarih ve başlık),
  tek kayıt olarak gösterilir ve tüm türleri taşır.
- "2006–05–01 00:00:00" gibi tablo zaman damgaları "1 Mayıs 2006" olarak gösterilir.
- Yılı olmayan tarihlere ("23 Şubat") yıl eklenir.
- "Yaklaşık" yalnızca tarihte gün de ay adı da yoksa yazılır ("yaklaşık 2006"). Ay ve yıl
  varsa ("Ocak 2006", "Şubat–Mart 1991") tarih olduğu gibi gösterilir; bu kayıtlara sarı
  "tarihi?" notu çizilmez. Kayıt penceresi gün sorusunu yalnızca tek ay ve yıl taşıyan,
  tek faaliyetlik etkinliklere sorar; yayınlara sormaz.
- Kategori alanındaki editör notları ve kısa iç kodlar (`osm4`, `kit 100` vb.)
  ve `D_` öneki herkese açık sayfada gösterilmez.
- Yalnızca "[Gizli bilgi içeriyor]" olan kayıtlar hiçbir sayfada gösterilmez ve sayılmaz
  (`raf-art.js`: `isSecret`, `site.js`: `isWithheld`).

Bu kurallar `assets/js/raf-art.js` içindeki `normalizeRow` ve `prepareRecords`
fonksiyonlarındadır. Arşiv, Görsel Özet ve kayıt sayfası (`site.js`) tekrar satırlarını
aynı biçimde tek kayıtta toplar ve uzun metni başlık ile not olarak aynı yerden böler
(`splitNote`); tarih biçimi ve kategori temizliği ise yalnızca ön sayfadadır.

`chronology_public.json` Haziran 2026 dışa aktarımından kalmadır; yedek olarak ve eski kayıt
numaralarını (TV00021) bugünkü kayıtlara eşlemek için kullanılır. Aynı aktarımın CSV
dosyaları (`chronology_public.csv` ve üç özet dosyası) hiçbir sayfada kullanılmıyordu ve
adresi bilinince indirilebildiği için Aralık 2026'da depodan kaldırıldı.

Sitede toplu indirme yoktur. Çalışma tablosu yalnızca kronoloji ekibine açıktır; Arşiv'e
eklenen "CSV indir" düğmesi bu yüzden Aralık 2026'da kaldırıldı ve yeniden eklenmemelidir.

Bir kaydın neye çizileceğine faaliyet kodu karar verir; kod ile faaliyet grubu
çeliştiğinde grup esas alınır. Örneğin kodu boş kalan toplantılar `site.js` ve Apps
Script'te `ÖTY` (öteki yayın) koduyla ama "Toplantılar" grubunda işaretleniyor;
bunlar yayın değil toplantı olarak çizilir.

## Çizimler ve görseller

Her kayıt, ne olduğuna göre çizilir: yayın kapağı, dergi kapağı, davetiye,
afiş, proje dosyası ya da kurum belgesi. Çizimler yalnızca kayıttaki bilgilerle
(başlık, tarih, sayı, konuşmacı, yayınevi) hazırlanır; sayfada temsili olduğu
yazılıdır. Faaliyet kodu varsa (TT, YYA, SER, KON…) neyin çizileceğini kod belirler.

Gerçek görsel eklemek için editör tablosuna iki isteğe bağlı sütun eklenir:

| Sütun başlığı | İçerik |
|---|---|
| `Görsel` | `assets/img/kayitlar/` içindeki dosya adı (ör. `tt-334.jpg`) ya da tam adres |
| `Görsel Kaynağı` | Kaynak satırı (ör. `Tarih Vakfı Arşivi`) |

Görseli olan kayıtta çizimin yerini görsel alır; olmayanlar çizimde kalır.
Görsel dosyaları bu depoda, `kronoloji/assets/img/kayitlar/` klasöründe tutulur;
başka bir sitenin adres değişikliği kronolojiyi bozmasın diye.

Sütunların canlı veriye geçmesi için güncellenen `ChronologyPublicApi.gs`
Apps Script projesine kopyalanıp **yeni sürüm olarak yeniden dağıtılmalıdır**
(Dağıt → Dağıtımları yönet → Düzenle → Yeni sürüm). Web uygulaması adresi
değişmez. Sütunlar eklenmezse hiçbir şey değişmez.

## Bağlantılar

Ön sayfa şu bağlantıları anlar (eski `timeline.html` adresleri de buraya yönlenir):

- `index.html?q=sergi`: aramayla açar
- `index.html?kind=publication` (birden çok tür: `kind=event,project`): türe göre süzer
- `archive.html?q=…&kind=…&period=2&status=month&code=KON&from=1996&to=2000&sort=reverse&view=table&page=2`:
  Arşiv'in durumu; `dashboard.html` aynı süzgeç adlarını kullanır. `status`: `day`, `month`,
  `approx`, `review`. Görsel Özet'teki "Arşivde ara" bağlantıları (`data-archive-link`) seçili
  arama ve süzgeçleri Arşiv'e taşır.

- `index.html#y1996`: o yılı açar
- `index.html#TV00019`: o kaydı açar
- "Kayıt sayfası" düğmesi mevcut `item.html?id=…` sayfasına gider; "Bağlantıyı
  kopyala" da bu adresi kopyalar.
- Düzeltme davetleri mevcut `contribute.html?id=…&title=…` formunu açar.

## Yerelde deneme

```bash
python3 -m http.server
# http://localhost:8000/kronoloji/
```

## Yayın öncesi düzeltmeler (Aralık 2026)

- **Sıralama:** Yalnızca ayı bilinen kayıtlar ("Mart 1993") artık o ayın başında, yalnızca yılı
  bilinenler yılın başında durur; önceden hepsi yılın sonuna, tam tarihli kayıtların arkasına
  düşüyordu. Kural iki yerde aynıdır: `raf-art.js` → `dateOrder`, `site.js` → `dateSortValue`.
- **Düzeltme formu:** Öneri `fetch` ile gönderilir ve Apps Script'in yanıtı okunur. "Öneriniz
  ulaştı" yalnızca yanıt `ok: true` ise yazılır; değilse form dolu kalır ve e-posta yolu
  önerilir. Başarılı gönderimden sonra form temizlenir.
- **Geri tuşu:** Ön sayfada bir kayıt açmak tarayıcı geçmişine bir adım ekler; Geri tuşu
  kaydı kapatır, siteden çıkarmaz (`raf.js` → `openRec`, `fromHash`).
- **Arama:** Sayıyla başlayan sözcükler sayının başından eşleşir ("1 mayıs", "11 Mayıs"ı
  bulmaz); tek başına kısa sayı (1–3 hane) tam eşleşir (`termIn` / `termMatches`).
- **Kod adları:** Süzgeçte ATL "Atölye / çalıştay" olarak, AKEMP ve İKEMP ayrı adlarla görünür.
- Atıfta çift tırnak, numarasız kayıt sayfası mesajı ve `preload` uyarıları düzeltildi.
- **Kopya dosyalar:** Saatlik eşitleme, yarıda kesilen çalışmalarda Drive'da "TV KRONOLOJİ" adlı
  geçici kopyalar bırakıyordu. Kopyalar artık "TV KRONOLOJI temp conversion …" adını alır, her
  çalışma bir öncekinden kalanı siler; eskiler için `cleanupLeftoverConversions` bir kez
  çalıştırılır (`apps-script/XlsxMirrorSync.gs`).
- **Grupsuz kodlar:** "Faaliyet Kodları" sekmesinde grubu boş bırakılan kodlar (CD, ÖTF) artık
  "Yer ekleri" sayılıp atlanmaz (`ChronologyPublicApi.gs` → `readActivityCodeMap`).

## Görsel Özet düzenlemesi (Aralık 2026)

- Üç grafik aynı sınıflamayı ve aynı renkleri kullanır: faaliyet alanları (Toplantılar, Yayınlar, Öteki etkinlikler, Projeler, Bilgi-Belge Merkezi). Renkler `site.js` içinde `ACTIVITY_GROUP_COLORS`.
- Grafikler tıklanır: yıl çubuğu Kronoloji’de o yılı, dönem ve tür satırları ile tarih kesinliği Arşiv’i aynı süzgeçlerle açar (`dashboardArchiveHref`).
- Çubukların üzerinde açılan bilgi kutusu `data-tip` özniteliğinden gelir (`initChartTips`).
- Yıl grafiği her genişlikte bütün yılları yan yana gösterir; ekseni yuvarlak sayılarla bölünür (`niceTicks`).
- “Seçili kayıtlardan” tablosu ilk on kaydı gösterir; tümü için Arşiv’e bağlanır. Sayfa başındaki büyük sayı kaldırıldı.
- Panel altlarındaki cümleler (en yoğun yıl, en yoğun dönem) veriden üretilir; Site Metinleri’ndeki `dashboard.chart.*.subtitle` anahtarları artık kullanılmıyor.
- Yıl–ay ısı haritası (`renderMonthChart`): her kutu bir ay; “Tümü / Yayınlar hariç” düğmesiyle iki sayım. Telefonda yıllar aşağı doğru dizilir. Kutuya tıklayınca Arşiv `?month=1997-09` ile o aya daralır; Arşiv’de “bütün aylar” ile kaldırılır.
