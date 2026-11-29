// Offline / CDN fallback: keeps the exhibit content accessible if the 3D engine cannot load.
setTimeout(() => {
  if (window.MUSEUM_READY) return;
  const wrap = document.createElement('section');
  wrap.dir = 'rtl';
  wrap.style.cssText = 'position:fixed;inset:86px 12px 12px;z-index:20;overflow:auto;background:#f2eadb;color:#173b34;padding:18px;border:1px solid #bd9252;font-family:Arial,sans-serif';
  wrap.innerHTML = `<div style="max-width:1100px;margin:auto"><p style="color:#9b7137">وضع العرض البديل</p><h1 style="font-family:serif">القهوة العربية وإرث الضيافة السعودية</h1><p style="line-height:2">تعذّر تحميل محرك العرض ثلاثي الأبعاد. يمكن استعراض محتوى المعرض في هذا الوضع. لتشغيل الجولة ثلاثية الأبعاد، اتصل بالإنترنت ثم أعد تحميل الصفحة حتى تُحمّل مكتبة Three.js.</p><div id="fallbackGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px"></div></div>`;
  document.body.appendChild(wrap);
  const cards = [
    ['حبوب البن المحمّصة','assets/coffee-item-1.webp','تبدأ الضيافة من الإعداد قبل لحظة الصب.'],
    ['الدلّة والفناجين','assets/coffee-item-2.webp','العلاقة بين أداة الصب وأداة التلقي.'],
    ['مائدة قهوة في السعودية','assets/coffee-item-3.webp','لقطة معاصرة محددة لا تعمم على جميع المناطق.'],
    ['القهوة والتمر','assets/coffee-item-4.webp','مشهد تفسيري مولّد بالذكاء الاصطناعي.'],
    ['جناح ذاكرة الضيافة','assets/coffee-item-5.webp','تصميم معرض معاصر متخيّل مولّد بالذكاء الاصطناعي.']
  ];
  const grid=wrap.querySelector('#fallbackGrid');
  cards.forEach(([title,img,desc])=>{const c=document.createElement('article');c.style.cssText='background:#fffaf0;border:1px solid #d6c7ae;padding:10px';c.innerHTML=`<img src="${img}" alt="${title}" style="width:100%;height:170px;object-fit:cover"><h2 style="font-family:serif">${title}</h2><p style="line-height:1.8">${desc}</p>`;grid.appendChild(c)});
}, 12000);
