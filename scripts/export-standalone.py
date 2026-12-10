#!/usr/bin/env python3
"""
dist/index.html'den, çift tıklayınca açılan tek dosyalık paylaşım HTML'i üretir.

Neden gerekli: Astro'nun ürettiği JavaScript "module" tipinde yüklenir ve
tarayıcılar file:// üzerinden modül yüklemeyi güvenlik gereği engeller. Bu yüzden
hydration kaldırılır, Program haftası (tek gerçek etkileşim) satır içi (klasik)
JavaScript ile yeniden kurulur; Çalışmalarımız listesi zaten tamamen statiktir.

Kullanım: npm run export
"""
import base64, json, mimetypes, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
OUT = ROOT / 'export' / 'RIM-Akademi.html'

if not (DIST / 'index.html').exists():
    sys.exit('Önce `npm run build` çalıştırın.')


# ---------------------------------------------------------------- veri ayrıştırma

def objects_in(block: str):
    """Tek seviye iç içe süslü parantezleri olan nesneleri kaba biçimde ayırır."""
    out, depth, start = [], 0, None
    for i, ch in enumerate(block):
        if ch == '{':
            if depth == 0:
                start = i
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0 and start is not None:
                out.append(block[start:i + 1])
                start = None
    return out


def fields(obj: str) -> dict:
    d = {}
    for k, v in re.findall(r"(\w+):\s*'((?:[^'\\]|\\.)*)'", obj):
        d[k] = v.replace("\\'", "'")
    for k, v in re.findall(r'(\w+):\s*"((?:[^"\\]|\\.)*)"', obj):
        d.setdefault(k, v.replace('\\"', '"'))
    return d


def read_programs():
    """schedule.ts → [{id, title, time, kind, description, repeat:{...}}, ...]"""
    txt = (ROOT / 'src/data/schedule.ts').read_text(encoding='utf-8')
    body = txt.split('export const programs')[1].split('/* ---------- tarih')[0]
    out = []
    for o in objects_in(body):
        if "id:" not in o:
            continue
        d = fields(o)
        rep = re.search(r'repeat:\s*\{(.*?)\}', o, re.S)
        r = {}
        if rep:
            inner = rep.group(1)
            t = re.search(r"type:\s*'([\w-]+)'", inner)
            r['type'] = t.group(1) if t else 'weekly'
            w = re.search(r'weekday:\s*(\d+)', inner)
            if w:
                r['weekday'] = int(w.group(1))
            if r['type'] == 'dates':
                dates = re.search(r"dates:\s*\[(.*?)\]", o, re.S)
                r['dates'] = re.findall(r"'([\d-]+)'", dates.group(1)) if dates else []
        d['repeat'] = r
        out.append(d)
    return out


# ---------------------------------------------------------------- HTML dönüşümü

html = (DIST / 'index.html').read_text(encoding='utf-8')

# 1) CSS'i göm
css = []
for href in re.findall(r'<link[^>]+rel="stylesheet"[^>]+href="(/_astro/[^"]+)"', html):
    css.append((DIST / href.lstrip('/')).read_text(encoding='utf-8'))
html = re.sub(r'<link[^>]+rel="stylesheet"[^>]+href="/_astro[^"]*"[^>]*>', '', html)
html = re.sub(r'<link[^>]+rel="modulepreload"[^>]*>', '', html)

# 2) Hydration script'lerini kaldır (file:// altında zaten çalışmaz)
html = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.S)

# Rim ve her çalışma detay sayfası ayrı birer statik sayfa olduğu için tek
# dosyada gerçek bir rota olarak bulunamaz; aynı dosyaya "gizli ek görünümler"
# olarak gömülüp JS ile açılıp kapanıyor. Bu, aşağıdaki görsel gömme / stil açma /
# link düzeltme adımlarından ÖNCE yapılır ki o adımlar bu içeriklere de uygulansın.
extra_styles = []
extra_views = []

def extract_view(src_path, main_open_pattern, view_id):
    """Bir alt sayfadan <style> ve <main> içeriğini çıkarır, gizli görünüm olarak hazırlar."""
    raw = (DIST / src_path).read_text(encoding='utf-8')
    style_m = re.search(r'<style>(.*?)</style>', raw, re.S)
    if style_m and style_m.group(1) not in extra_styles:
        extra_styles.append(style_m.group(1))
    main_m = re.search(main_open_pattern + r'.*?</main>', raw, re.S)
    if not main_m:
        sys.exit(f'{src_path} içinde beklenen <main> bulunamadı.')
    main_html = main_m.group(0)
    # Açılış etiketine id + hidden eklenir (örn. <main class="rim" ...> → <main id="view-rim" hidden class="rim" ...>)
    open_tag_m = re.match(main_open_pattern, main_html)
    new_open = open_tag_m.group(0).replace('<main ', f'<main id="{view_id}" hidden ', 1)
    main_html = new_open + main_html[open_tag_m.end():]
    extra_views.append(main_html)

extract_view('rim/index.html', r'<main class="rim"[^>]*>', 'view-rim')
extract_view('hakkimizda/index.html', r'<main class="about-page"[^>]*>', 'view-hakkimizda')

workSlugs = sorted(p.name for p in (DIST / 'calismalar').iterdir() if p.is_dir())
for slug in workSlugs:
    extract_view(f'calismalar/{slug}/index.html', r'<main class="work"[^>]*>', f'view-work-{slug}')

assert '<main>' in html, 'Ana sayfada etiketsiz <main> bulunamadı.'
html = html.replace('<main>', '<main id="view-home">', 1)
# Ek görünümleri, ilk <main>...</main> kapanışının hemen ardına ekle.
close_at = html.index('</main>') + len('</main>')
html = html[:close_at] + ''.join(extra_views) + html[close_at:]


# 3) Framer'ın sunucuda bıraktığı gizli başlangıç durumlarını aç
#    (site-header__progress gibi scaleX(...) kullanan öğelere dokunmaz)
def open_style(m):
    s = m.group(1)
    s = re.sub(r'opacity:\s*0(?!\.)', 'opacity:1', s)
    s = re.sub(r'translateY\([^)]*\)', 'translateY(0)', s)
    s = re.sub(r'translate3d\([^)]*\)', 'none', s)
    s = re.sub(r'(?<![a-zA-Z])scale\([^)]*\)', 'scale(1)', s)
    return f'style="{s}"'
html = re.sub(r'style="([^"]*)"', open_style, html)

# 4) Görselleri data URI olarak göm
def data_uri(path_rel: str) -> str:
    p = DIST / path_rel.lstrip('/')
    mime = mimetypes.guess_type(str(p))[0] or 'image/jpeg'
    return f'data:{mime};base64,' + base64.b64encode(p.read_bytes()).decode()

def embed(m):
    src = m.group(1)
    return f'src="{data_uri(src)}"' if (DIST / src.lstrip('/')).exists() else m.group(0)
html = re.sub(r'src="(/images/[^"]+)"', embed, html)
html = re.sub(r'<meta[^>]+(?:property="og:image"|name="twitter:image")[^>]*>', '', html)
html = re.sub(r'<link[^>]+rel="(?:icon|apple-touch-icon|manifest|canonical)"[^>]*>', '', html)

# 5) Sayfa içi gezinme: gerçek sayfa değişimi yerine görünüm değiştiriyor.
#    Sıra önemli — en özel örüntüden en genele doğru.
html = re.sub(r'href="/calismalar/([a-z0-9-]+)"', r'href="#top" data-view="work-\1"', html)
# "/#program" gibi bağlantılar: home görünümüne geç, sonra o bölüme kaydır.
html = re.sub(r'href="/#([a-zA-Z0-9_-]+)"', r'href="#\1" data-view="home" data-anchor="\1"', html)
html = html.replace('href="/rim"', 'href="#top" data-view="rim"')
html = html.replace('href="/hakkimizda"', 'href="#top" data-view="hakkimizda"')
html = html.replace('href="/"', 'href="#top" data-view="home"')

programs = read_programs()

extra_css = """
astro-island{display:contents}
main[hidden]{display:none}
""" + '\n'.join(extra_styles)

# 6) Program haftası: schedule.ts'teki kurallarla tarayıcıda yeniden hesaplanır.
#    ProgramWeek.tsx ile birebir aynı mantık (startOfWeek/occursOn/formatDateParts).
js = """
(function(){
  var PROGRAMS = __PROGRAMS__;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var DAY_MS = 86400000;

  /* ---- üst menü ---- */
  var header = $('.site-header'), burger = $('.site-header__burger'), nav = $('.site-header__nav');
  addEventListener('scroll', function(){
    if (header) header.classList.toggle('site-header--scrolled', scrollY > 40);
  }, {passive:true});
  if (burger && nav) burger.addEventListener('click', function(){
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
  });

  /* ---- görünüm değiştirici: tüm sayfalar tek dosyada gizli görünümler ---- */
  var HOME_TITLE = "RİM Akademi — İnsan, Düşünce, Değer";
  var RIM_TITLE = "Rim — Ruhumun Ruhu | RİM Akademi";
  var HAKKIMIZDA_TITLE = "Hakkımızda — RİM Akademi";
  var views = $$('[id^="view-"]');
  function showView(name, anchor){
    var target = 'view-' + name;
    views.forEach(function(v){ v.hidden = v.id !== target; });
    if (name === 'home') document.title = HOME_TITLE;
    else if (name === 'rim') document.title = RIM_TITLE;
    else if (name === 'hakkimizda') document.title = HAKKIMIZDA_TITLE;
    else {
      var heading = $('.work__title', $('#' + target));
      document.title = (heading ? heading.textContent.trim() : 'Çalışmalarımız') + ' — RİM Akademi';
    }
    var scrollTarget = anchor && name === 'home' ? $('#' + anchor, $('#view-home')) : null;
    // CSS'teki scroll-behavior:smooth, headless/otomasyon ortamlarında rAF'a
    // bağlı kalabiliyor; görünüm değişiminde anlık zıplama daha güvenilir.
    var root = document.documentElement, prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    if (scrollTarget) scrollTarget.scrollIntoView({ block: 'start' });
    else scrollTo(0, 0);
    root.style.scrollBehavior = prevBehavior;
    if (nav && nav.classList.contains('is-open')) burger.click();
  }
  $$('[data-view]').forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault();
      showView(a.getAttribute('data-view'), a.getAttribute('data-anchor'));
    });
  });

  /* ---- tarih yardımcıları (src/data/schedule.ts ile birebir) ---- */
  var WEEKDAY_SHORT = ['Pt','Sa','Ça','Pe','Cu','Ct','Pz'];
  var TR_WEEKDAY_LONG = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  var TR_MONTH_LONG = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  var TR_MONTH_SHORT = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

  function toISO(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function isoWeekday(d){ return d.getDay() || 7; }
  function startOfWeek(d){
    var out = new Date(d); out.setHours(0,0,0,0);
    out.setDate(out.getDate() - (isoWeekday(out) - 1));
    return out;
  }
  function isLastWeekdayOfMonth(d, wd){
    if (isoWeekday(d) !== wd) return false;
    var n = new Date(d); n.setDate(n.getDate()+7);
    return n.getMonth() !== d.getMonth();
  }
  function occursOn(p, d){
    var r = p.repeat || {};
    if (r.type === 'daily') return true;
    if (r.type === 'weekly') return isoWeekday(d) === r.weekday;
    if (r.type === 'monthly-last-weekday') return isLastWeekdayOfMonth(d, r.weekday);
    if (r.type === 'dates') return (r.dates || []).indexOf(toISO(d)) >= 0;
    return false;
  }
  function minutesOfDay(time){
    var m = /^(\\d{1,2})[.:](\\d{2})$/.exec((time||'').trim());
    return m ? (+m[1])*60 + (+m[2]) : 24*60;
  }
  function formatDateParts(iso){
    var d = new Date(iso + 'T00:00:00');
    return {
      day: ('0'+d.getDate()).slice(-2),
      month: TR_MONTH_SHORT[d.getMonth()],
      weekday: TR_WEEKDAY_LONG[d.getDay()],
      long: d.getDate()+' '+TR_MONTH_LONG[d.getMonth()]+' '+d.getFullYear(),
    };
  }

  /* ---- Program haftası: ProgramWeek.tsx'in vanilla JS karşılığı ---- */
  var week = $('.week');
  if (week) {
    var today = new Date(); today.setHours(0,0,0,0);
    var weekStart = startOfWeek(today);
    var selected = toISO(today);

    function render(){
      var days = [];
      for (var i=0;i<7;i++){
        var d = new Date(weekStart.getTime() + i*DAY_MS);
        days.push({ date: d, iso: toISO(d), count: PROGRAMS.filter(function(p){ return occursOn(p, d); }).length });
      }

      var end = new Date(weekStart.getTime() + 6*DAY_MS);
      var a = formatDateParts(toISO(weekStart)), b = formatDateParts(toISO(end));
      var range = $('.week__range', week);
      if (range) range.textContent = a.day+' '+a.month+' – '+b.day+' '+b.month+' '+end.getFullYear();

      var daysEl = $('.week__days', week);
      if (daysEl) {
        daysEl.innerHTML = days.map(function(d, i){
          var isToday = d.iso === toISO(today);
          var cls = 'week__day' + (isToday ? ' is-today' : '');
          return '<button type="button" aria-pressed="'+(selected===d.iso)+'" class="'+cls+'" data-iso="'+d.iso+'">'
            + '<span class="week__dow">'+WEEKDAY_SHORT[i]+'</span>'
            + '<b>'+d.date.getDate()+'</b>'
            + '<span class="week__count">'+(d.count ? d.count+' etkinlik' : '—')+'</span>'
            + '</button>';
        }).join('');
        $$('.week__day', daysEl).forEach(function(btn){
          btn.addEventListener('click', function(){ selected = btn.getAttribute('data-iso'); render(); });
        });
      }

      var dateEl = $('.week__date', week);
      var sp = formatDateParts(selected);
      if (dateEl) dateEl.textContent = sp.long+' '+sp.weekday;

      var d0 = new Date(selected + 'T00:00:00');
      var ofDay = PROGRAMS.filter(function(p){ return occursOn(p, d0); })
        .sort(function(x, y){ return minutesOfDay(x.time) - minutesOfDay(y.time); });

      var listEl = $('.week__list', week), emptyEl = $('.week__empty', week);
      if (ofDay.length) {
        if (!listEl) {
          listEl = document.createElement('ul');
          listEl.className = 'week__list';
          week.appendChild(listEl);
        }
        listEl.innerHTML = ofDay.map(function(p){
          return '<li class="lesson"><time class="lesson__time">'+p.time+'</time><div>'
            + '<p class="eyebrow lesson__kind">'+p.kind+'</p>'
            + '<h3 class="lesson__title">'+p.title+'</h3>'
            + (p.description ? '<p class="lesson__desc">'+p.description+'</p>' : '')
            + '</div></li>';
        }).join('');
        if (emptyEl) emptyEl.remove();
      } else {
        if (listEl) listEl.remove();
        if (!emptyEl) {
          emptyEl = document.createElement('p');
          emptyEl.className = 'week__empty';
          week.appendChild(emptyEl);
        }
        emptyEl.textContent = 'Bu gün için planlanmış bir program yok.';
      }
    }

    var prev = $('.week__nav:first-child', week), next = $('.week__nav:last-child', week);
    if (prev) prev.addEventListener('click', function(){ weekStart = new Date(weekStart.getTime() - 7*DAY_MS); selected = toISO(weekStart); render(); });
    if (next) next.addEventListener('click', function(){ weekStart = new Date(weekStart.getTime() + 7*DAY_MS); selected = toISO(weekStart); render(); });

    render();
  }
})();
"""
js = js.replace('__PROGRAMS__', json.dumps(programs, ensure_ascii=False))

inject = '<style>' + '\n'.join(css) + extra_css + '</style>'
html = html.replace('</head>', inject + '</head>', 1)
html = html.replace('</body>', '<script>' + js + '</script></body>', 1)

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding='utf-8')
print(f'{OUT}  ({OUT.stat().st_size/1024/1024:.1f} MB)')
