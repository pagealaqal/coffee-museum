// Accessible fallback if the browser cannot initialize WebGL.
let fallback;
const timer = setTimeout(async () => {
  if (window.MUSEUM_READY) return;
  fallback = document.createElement('section');
  fallback.id = 'fallback';
  fallback.dir = 'rtl';
  fallback.style.cssText = 'position:fixed;inset:0;z-index:30;overflow:auto;background:#f5eddd;color:#173b34;padding:28px;font:14px/2 Tahoma,Arial,sans-serif';
  const heading = document.createElement('h1');
  heading.textContent = 'دار القهوة · العرض البديل';
  const note = document.createElement('p');
  note.textContent = 'لم يكتمل تشغيل العرض ثلاثي الأبعاد في هذا المتصفح. جرّب Chrome حديثًا مع تفعيل تسريع الرسوميات، أو استعرض بطاقات المعروضات هنا.';
  const retry = document.createElement('button');
  retry.textContent = 'إعادة تحميل الجولة';
  retry.onclick = () => location.reload();
  fallback.append(heading, note, retry);
  document.body.append(fallback);
  try {
    const { items } = await import('./exhibits.js?v=360-4');
    for (const item of items) {
      const article = document.createElement('article');
      article.style.cssText = 'max-width:800px;margin:20px auto;padding:18px;border:1px solid #c4a16b;background:#fffaf0';
      if (item.image) {
        const image = document.createElement('img');
        image.src = item.image; image.alt = item.title;
        image.style.cssText = 'max-width:100%;max-height:300px;object-fit:contain';
        article.append(image);
      }
      const title = document.createElement('h2'), text = document.createElement('p'), kind = document.createElement('small');
      title.textContent = item.title; text.textContent = item.desc; kind.textContent = item.type;
      article.append(kind, title, text);
      fallback.append(article);
    }
  } catch { note.textContent += ' تحقق من اتصال الإنترنت ثم أعد التحميل.'; }
}, 18000);
window.addEventListener('museum-ready', () => { clearTimeout(timer); fallback?.remove(); });
