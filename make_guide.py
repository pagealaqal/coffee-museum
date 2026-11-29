from PIL import Image, ImageDraw, ImageFont
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
import os, textwrap
BASE=os.path.dirname(__file__); A=os.path.join(BASE,'assets'); OUT=os.path.join(BASE,'PROJECT_GUIDE.pdf')
W,H=1240,1754
font='/usr/share/fonts/truetype/noto/NotoSansArabicUI-Regular.ttf'
bold='/usr/share/fonts/truetype/noto/NotoSansArabic-SemiBold.ttf'
def F(sz,b=False): return ImageFont.truetype(bold if b else font,sz)
def draw_rtl(d,xy,text,sz=30,fill='#173b34',b=False,anchor='ra',spacing=10):
 d.multiline_text(xy,text,font=F(sz,b),fill=fill,anchor=anchor,direction='rtl',language='ar',spacing=spacing,align='right')
def basepage(title,sub=''):
 im=Image.new('RGB',(W,H),'#f2eadb'); d=ImageDraw.Draw(im)
 d.rectangle((35,35,W-35,H-35),outline='#bd9252',width=3)
 d.rectangle((35,35,W-35,220),fill='#102f2b')
 draw_rtl(d,(W-85,105),title,48,'#f4ead8',True)
 if sub: draw_rtl(d,(W-85,170),sub,23,'#d7bd91')
 return im,d
pages=[]
# Cover
im=Image.new('RGB',(W,H),'#102f2b');d=ImageDraw.Draw(im);d.rectangle((35,35,W-35,H-35),outline='#bd9252',width=3)
cover=Image.open(os.path.join(A,'image6.jpeg')).convert('RGB'); cover.thumbnail((1060,620)); im.paste(cover,((W-cover.width)//2,290))
draw_rtl(d,(W-100,150),'القهوة العربية وإرث الضيافة السعودية',54,'#f3e8d4',True)
draw_rtl(d,(W-100,220),'دليل المشروع والمتحف الافتراضي ثلاثي الأبعاد',28,'#d4b47b')
draw_rtl(d,(W-100,1050),'متحف رقمي تفاعلي · مجموعة ٤',30,'#f3e8d4',True)
draw_rtl(d,(W-100,1120),'مقرر تاريخ فنون الحضارات · جامعة الطائف',24,'#d4b47b')
draw_rtl(d,(W-100,1570),'للأغراض التعليمية غير التجارية',20,'#d4b47b')
pages.append(im)
# Route
im,d=basepage('مسار الزيارة المتحفية','تسلسل العرض مستند إلى ملف المشروع المرفق')
route=[('المدخل','ذاكرة الضيافة ومعناها'),('١ · حبوب البن','الإعداد قبل لحظة الصب'),('٢ · الدلة والفناجين','أداة الصب وأداة التلقي'),('٣ · مائدة القهوة','مثال فوتوغرافي معاصر'),('٤ · القهوة والتمر','مشهد تفسيري مولّد'),('٥ · جناح الذاكرة','انتقال الممارسة بين الأجيال')]
y=330
for i,(a,b) in enumerate(route):
 d.rounded_rectangle((130,y,1110,y+165),radius=22,fill='#fffaf0',outline='#bd9252',width=3)
 d.ellipse((1020,y+43,1085,y+108),fill='#173b34',outline='#bd9252',width=2)
 d.text((1052,y+75),str(i),font=F(28,True),fill='#f2eadb',anchor='mm')
 draw_rtl(d,(970,y+62),a,31,'#173b34',True)
 draw_rtl(d,(970,y+115),b,22,'#6e6759')
 y+=190
pages.append(im)
# Collection page
im,d=basepage('العناصر المعروضة','الصور مأخوذة من ملف المشروع الأصلي؛ التمييز بين التوثيق والتفسير محفوظ')
entries=[('حبوب البن المحمّصة','image1.jpeg','أصلي موثّق · freestock.ca · CC BY-SA 3.0'),('الدلّة والفناجين','image2.jpeg','أصلي موثّق · Canbel · CC BY-SA 4.0'),('مائدة قهوة في السعودية','image3.jpeg','أصلي موثّق · Cloud Consciousness · CC0 1.0'),('القهوة والتمر','image4.jpeg','مشهد تفسيري مولّد بالذكاء الاصطناعي'),('جناح ذاكرة الضيافة','image5.jpeg','تصميم معرض معاصر متخيّل مولّد بالذكاء الاصطناعي')]
y=270
for title,img,desc in entries:
 d.rounded_rectangle((75,y,1165,y+260),radius=18,fill='#fffaf0',outline='#d4c5a8',width=2)
 pic=Image.open(os.path.join(A,img)).convert('RGB');pic.thumbnail((390,225));im.paste(pic,(95,y+18))
 draw_rtl(d,(1110,y+85),title,31,'#173b34',True)
 draw_rtl(d,(1110,y+145),desc,20,'#88683c')
 y+=278
pages.append(im)
# technical notes
im,d=basepage('التشغيل والملاحظات الفنية','إصدار أول قابل للتشغيل والتطوير')
sections=[('تشغيل المتحف','فك ضغط ZIP، ثم شغّل خادماً محلياً داخل المجلد باستخدام: python -m http.server 8000 ثم افتح localhost:8000.'),('التحكم','الحاسوب: WASD أو الأسهم للحركة، والماوس لتوجيه النظر. الهاتف: أزرار الاتجاهات. انقر على القطعة لفتح البطاقة.'),('المكتبة ثلاثية الأبعاد','يعتمد المشهد ثلاثي الأبعاد على Three.js من CDN؛ لذلك يتطلب تحميل محرك العرض اتصالاً بالإنترنت. الصور والمحتوى داخل الحزمة.'),('نموذج الدلة','مجسم تعليمي برمجي قابل للدوران، وليس مسحاً رقمياً لقطعة تراثية أصلية.'),('مراجعة التوثيق','الملف يضم خمسة عناصر موثقة، بينما سجل التحقق يحوي ستة صفوف والصف الثالث مكرر. كما توجد اختلافات بين بعض أسماء المراجع في البطاقات وسجل الإنتاج؛ يلزم التحقق من روابط المصادر الأصلية قبل التسليم.'),('النشر','ارفع محتويات المجلد إلى استضافة صفحات ثابتة، واجعل index.html في جذر الموقع.')]
y=300
for title,body in sections:
 d.rounded_rectangle((80,y,1160,y+190),radius=18,fill='#fffaf0',outline='#d4c5a8',width=2)
 draw_rtl(d,(1115,y+48),title,28,'#9b7137',True)
 draw_rtl(d,(1115,y+105),body,20,'#263b34')
 y+=210
pages.append(im)
# Create PDF with rasterized Arabic pages
c=canvas.Canvas(OUT,pagesize=A4)
for i,im in enumerate(pages):
 p=os.path.join(BASE,f'_guide_page_{i+1}.jpg');im.save(p,'JPEG',quality=90)
 c.drawImage(ImageReader(p),0,0,width=A4[0],height=A4[1],preserveAspectRatio=False,mask='auto');c.showPage();os.remove(p)
c.save()
print(OUT,os.path.getsize(OUT))
