import * as THREE from 'three';

const items = [
 {id:1,title:'حبوب البن المحمّصة',context:'ثقافة القهوة في السعودية، معاصر؛ مكان التصوير غير موثّق',type:'أصلي موثّق',image:'assets/coffee-item-1.webp',desc:'تربط الحبوب تجهيز القهوة بعمل يسبق لحظة استقبال الضيف، وتوضح أن الضيافة تبدأ من الإعداد وليس من الصب.',source:'freestock.ca؛ 31 يناير 2007؛ CC BY-SA 3.0',rights:'الصورة الأصلية دون تعديل؛ للأغراض التعليمية غير التجارية.',note:'لا توثّق الصورة منشأ الحبوب أو درجة التحميص السعودية؛ لذلك لم تُنسب إلى سلالة أو منطقة محددة.',human:'اختيار اللقطة وكتابة بطاقة تفصل بين التوضيح البصري ومنشأ الحبوب.'},
 {id:2,title:'الدلّة والفناجين',context:'تراث عربي مشترك، صورة معاصرة؛ مكان التصوير غير موثّق',type:'أصلي موثّق',image:'assets/coffee-item-2.webp',desc:'يتيح وضع الدلة والفناجين في الصورة نفسها قراءة العلاقة بين أداة الصب وأداة التلقي.',source:'Canbel؛ 15 أبريل 2017؛ CC BY-SA 4.0',rights:'الصورة الأصلية دون تعديل؛ للأغراض التعليمية غير التجارية.',note:'شكل الدلة لا يكفي لإثبات بلد الصنع أو الحقبة؛ لذا وُسمت القطعة عربية مشتركة دون نسب محلي.',human:'انتقاء الصورة كما نُشرت، وشرح الصلة بين الدلة والفنجان دون تعديل القطعة.'},
 {id:3,title:'مائدة قهوة في السعودية',context:'السعودية، 2019، ممارسة معاصرة',type:'أصلي موثّق',image:'assets/coffee-item-3.webp',desc:'اخترنا لقطة محددة المكان والزمن كي نقارن مائدة حقيقية بمشهد مولّد دون الخلط بينهما.',source:'Cloud Consciousness؛ 11 ديسمبر 2019؛ CC0 1.0',rights:'الصورة الأصلية دون تعديل؛ للأغراض التعليمية غير التجارية.',note:'لا تعمّم اللقطة على جميع مناطق المملكة أو أنواع الضيافة؛ قُدّمت بوصفها مثالاً واحداً.',human:'إبقاء الصورة دون تعديل وشرح حدود تمثيلها في البطاقة.'},
 {id:4,title:'القهوة والتمر',context:'مشهد تفسيري معاصر مستلهم من ضيافة السعودية',type:'مولّد بالذكاء الاصطناعي',image:'assets/coffee-item-4.webp',desc:'ينقل المشهد الزيارة من مشاهدة الأدوات إلى فهم المعنى الاجتماعي للتقديم. وتستند الآداب المذكورة إلى المصدر النصي لا إلى الصورة.',source:'اليونسكو؛ مرجع سياق القهوة العربية',rights:'صورة مولّدة لأغراض العرض؛ لا تُنسب إلى جهة رسمية. للأغراض التعليمية غير التجارية.',note:'الصورة تخيّلية؛ استُبعدت الرموز الوطنية المولّدة ولم تُستخدم الزخارف أو العمارة الظاهرة بوصفها مراجع.',human:'إعادة تأطير الصورة حول الدلة والتمر، واستبعاد العلم، وإضافة شرح مكتوب للآداب من مرجع موثّق.',prompt:'مشهد أفقي يعرض القهوة والتمر ضمن ضيافة سعودية معاصرة، مع دلّة نحاسية وصحن تمر وفناجين صغيرة على نسيج هندسي وإضاءة دافئة، دون أعلام أو شعارات أو كتابات.'},
 {id:5,title:'جناح ذاكرة الضيافة',context:'السعودية، تصميم معرض معاصر متخيّل',type:'مولّد بالذكاء الاصطناعي',image:'assets/coffee-item-5.webp',desc:'يعيد ترتيب الأدوات في قاعة معاصرة لطرح سؤال انتقال المعرفة من المجلس إلى سياق تعليمي.',source:'اللجنة الوطنية السعودية لليونسكو؛ مرجع القراءة والسياق التراثي',rights:'صورة مولّدة لأغراض العرض؛ لا تُنسب إلى جهة رسمية. للأغراض التعليمية غير التجارية.',note:'الجناح ليس متحفاً قائماً، والزخارف ليست توثيقاً لنسيج أو طراز محلي محدد.',human:'استبعاد أعلى القوس والشعار بالقص، وبناء مسار زيارة مستقل لا يكرر ترتيب اللوحات المولّدة.',prompt:'تصور أفقي لجناح تعليمي معاصر عن إرث القهوة السعودية، بمنصتين لأدوات القهوة والتمر ومدخل مقوّس وإضاءة دافئة، دون زوار أو شعارات أو نصوص.'},
 {id:6,title:'المهباش وإيقاع التحميص',context:'أداة تقليدية مرتبطة بإعداد القهوة العربية',type:'تحفة تفسيرية',image:'assets/image6.jpeg',desc:'يظهر المهباش بوصفه أداة للعمل والإيقاع؛ فصوت الطحن جزء من ذاكرة المجلس وليس مجرد خطوة تقنية.',source:'مرجع سياق القهوة العربية؛ بطاقة تفسيرية تعليمية',rights:'الصورة من أصول المشروع؛ للأغراض التعليمية غير التجارية.',note:'تشرح البطاقة الوظيفة الثقافية للأداة دون نسب الصورة إلى منطقة أو حقبة محددة.',human:'اختيار الصورة وصياغة بطاقة تفرق بين الاستخدام العملي والدلالة الاجتماعية.'},
 {id:7,title:'محمصة البن والنار الهادئة',context:'أداة تحضير تفسيرية لمراحل تجهيز البن',type:'تحفة تفسيرية',image:'assets/image7.jpeg',desc:'تربط المحمصة بين النار والوقت والخبرة، وتوضح أن اختلاف التحميص يغير الرائحة واللون قبل الطحن.',source:'بطاقة تفسيرية عن مراحل إعداد القهوة العربية',rights:'الصورة من أصول المشروع؛ للأغراض التعليمية غير التجارية.',note:'المشهد تعليمي ولا يحدد نوعاً واحداً من المحامص أو طريقة استعمال بعينها.',human:'إضافة سياق مبسط يشرح المرحلة دون ادعاء توثيق صناعي.'},
 {id:8,title:'الفنجان وعلامة الترحيب',context:'أداة تقديم ذات حضور اجتماعي في المجلس',type:'تحفة تفسيرية',image:'assets/image8.jpeg',desc:'الفنجان صغير الحجم لكنه يحمل معنى الترحاب وتتابع الضيافة، وتمنح حركته بين المضيف والضيف إيقاعاً للمجلس.',source:'مرجع العادات المرتبطة بتقديم القهوة العربية',rights:'الصورة من أصول المشروع؛ للأغراض التعليمية غير التجارية.',note:'تختلف أشكال الفناجين وطرق تقديمها باختلاف البيئات والمناسبات.',human:'صياغة وصف يركز على الفعل الاجتماعي لا على شكل واحد بوصفه معياراً.'},
 {id:9,title:'المبخرة وأثر العطر',context:'عنصر حسي مكمل لمشهد الضيافة',type:'تحفة تفسيرية',image:'assets/image9.jpeg',desc:'تضيف المبخرة طبقة حسية إلى تجربة الضيافة، حيث يتجاور العطر مع رائحة البن والتمر في ذاكرة المكان.',source:'بطاقة تفسيرية عن مكملات مجلس القهوة',rights:'الصورة من أصول المشروع؛ للأغراض التعليمية غير التجارية.',note:'القطعة معروضة للتفسير العام وليست نسبة إلى طراز محلي محدد.',human:'ربط العنصر الحسي بسياق الزيارة دون اختزال الضيافة فيه.'}
];
const zones=[
 {name:'المدخل والتمهيد',sub:'المدخل الرئيسي',hint:'تبدأ الرحلة من ذاكرة الضيافة ومعناها.'},
 {name:'حبوب البن المحمّصة',sub:'المحطة الأولى · الإعداد',hint:'الضيافة تبدأ من الإعداد قبل لحظة الصب.'},
 {name:'الدلّة والفناجين',sub:'المحطة الثانية · أدوات التقديم',hint:'أداة الصب وأداة التلقّي في مشهد واحد.'},
 {name:'مائدة قهوة في السعودية',sub:'المحطة الثالثة · ممارسة معاصرة',hint:'مثال فوتوغرافي محدد، لا تعميم على جميع المناطق.'},
 {name:'القهوة والتمر',sub:'المحطة الرابعة · مشهد تفسيري',hint:'صورة مولّدة للتفسير البصري وليست وثيقة تاريخية.'},
 {name:'جناح ذاكرة الضيافة',sub:'المحطة الختامية · انتقال الذاكرة',hint:'كيف تنتقل العادة من المجلس إلى الأجيال القادمة؟'}
];
const container=document.getElementById('scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x142b27);scene.fog=new THREE.Fog(0x142b27,22,62);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,120);camera.position.set(0,1.68,8);camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;container.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8dfc8,0x273c35,2.1));
const ambient=new THREE.AmbientLight(0xffe6c5,.45);scene.add(ambient);
const gold=new THREE.MeshStandardMaterial({color:0xb88a4d,metalness:.72,roughness:.27});const cream=new THREE.MeshStandardMaterial({color:0xe8ddc8,roughness:.8});const green=new THREE.MeshStandardMaterial({color:0x173b34,roughness:.78});const dark=new THREE.MeshStandardMaterial({color:0x102822,roughness:.8});
function box(w,h,d,mat,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
// Gallery shell: architectural corridor with repeated portals and warm coves.
box(11,.35,54,cream,0,-.25,-18,false);box(11,.22,54,dark,0,5.5,-18,false);box(.35,5.8,54,green,-5.55,2.65,-18,false);box(.35,5.8,54,green,5.55,2.65,-18,false);
// floor inlay strips
for(let x of [-3.8,3.8])box(.035,.012,52,gold,x,-.06,-18,false);
for(let z of [5,-3,-11,-19,-27,-35,-43]){box(11,.16,.22,gold,0,0,z,false);box(.2,5.3,.2,gold,-5.25,2.6,z,false);box(.2,5.3,.2,gold,5.25,2.6,z,false);}
// columns and ceiling coffers
for(let z of [3,-5,-13,-21,-29,-37])for(let x of [-4.85,4.85]){box(.48,5.2,.55,cream,x,2.45,z);box(.66,.22,.72,gold,x,5.1,z);box(.62,.2,.68,gold,x,.08,z);}
// warm lights
for(let z of [3,-5,-13,-21,-29,-37]){let l=new THREE.PointLight(0xffd69b,85,12,2);l.position.set(0,4.8,z);scene.add(l);let l2=new THREE.PointLight(0xc58b4b,22,8,2);l2.position.set(-4.1,3.8,z);scene.add(l2);}
// entrance arch impression
for(let x of [-2.9,2.9])box(.28,4.2,.38,gold,x,2.1,6);
box(6.0,.3,.45,gold,0,4.2,6);
// decorative wall panels
for(let z of [-1,-9,-17,-25,-33,-41]){box(.045,2.8,.045,gold,-5.33,2.6,z);box(.045,2.8,.045,gold,5.33,2.6,z);}
const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();const interactables=[];const loader=new THREE.TextureLoader();
function labelTexture(title,sub){const c=document.createElement('canvas');c.width=1024;c.height=300;const ctx=c.getContext('2d');ctx.fillStyle='#173b34';ctx.fillRect(0,0,1024,300);ctx.strokeStyle='#bd9252';ctx.lineWidth=8;ctx.strokeRect(18,18,988,264);ctx.fillStyle='#d8bd8c';ctx.font='bold 62px serif';ctx.textAlign='center';ctx.fillText(title,512,130);ctx.fillStyle='#eee4d1';ctx.font='34px sans-serif';ctx.fillText(sub,512,205);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function makePanel(item,index,z,side=-1){const wall=side<0?-1:1;const x=wall*5.30;const facing=wall<0?Math.PI/2:-Math.PI/2;const frame=box(.18,3.55,4.3,gold,x,2.75,z);const mat=new THREE.MeshStandardMaterial({color:0xf0e5d1,roughness:.55});const board=new THREE.Mesh(new THREE.PlaneGeometry(3.95,3.18),mat);board.position.set(wall*5.195,2.78,z);board.rotation.y=facing;scene.add(board);
 const tex=loader.load(item.image);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();const art=new THREE.Mesh(new THREE.PlaneGeometry(3.75,2.45),new THREE.MeshBasicMaterial({map:tex}));art.position.set(wall*5.17,3.05,z);art.rotation.y=facing;scene.add(art);art.userData.item=item;interactables.push(art);
 const plaque=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.5),new THREE.MeshBasicMaterial({map:labelTexture(item.title,item.type)}));plaque.position.set(wall*5.16,1.73,z);plaque.rotation.y=facing;scene.add(plaque);
 const spot=new THREE.PointLight(0xffd49b,20,6,2);spot.position.set(wall*4.1,4.6,z);scene.add(spot);
 const ped=box(1.45,.16,1.45,gold,wall*2.4,.05,z);const top=box(1.35,.09,1.35,cream,wall*2.4,.17,z);top.userData.item=item;interactables.push(top);
}
// stations placed sequentially along the left wall; first two near entrance, remaining deeper.
const zs=[1,-6,-14,-22,-30];items.slice(0,5).forEach((it,i)=>makePanel(it,i,zs[i],-1));
const rightZs=[1,-6,-14,-22];items.slice(5).forEach((it,i)=>makePanel(it,i+5,rightZs[i],1));
// Build an educational, stylized dallah model at the second station; explicitly interpretive, not a scanned artifact.
function createDallah(x,y,z,scale=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);const profile=[new THREE.Vector2(.0,0),new THREE.Vector2(.28,.02),new THREE.Vector2(.42,.16),new THREE.Vector2(.48,.42),new THREE.Vector2(.42,.68),new THREE.Vector2(.29,.83),new THREE.Vector2(.24,.96),new THREE.Vector2(.25,1.02),new THREE.Vector2(.0,1.02)];const body=new THREE.Mesh(new THREE.LatheGeometry(profile,40),gold);body.castShadow=true;g.add(body);const neck=new THREE.Mesh(new THREE.CylinderGeometry(.22,.25,.16,32),gold);neck.position.y=1.02;g.add(neck);const lid=new THREE.Mesh(new THREE.ConeGeometry(.22,.24,32),gold);lid.position.y=1.22;g.add(lid);const knob=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),gold);knob.position.y=1.38;g.add(knob);const spout=new THREE.Mesh(new THREE.CylinderGeometry(.06,.13,.62,16),gold);spout.rotation.z=-Math.PI/2.5;spout.position.set(.46,.7,0);g.add(spout);const handle=new THREE.Mesh(new THREE.TorusGeometry(.28,.055,12,32,Math.PI*1.55),gold);handle.rotation.z=Math.PI/2;handle.position.set(-.42,.68,0);g.add(handle);scene.add(g);g.userData.item=items[1];interactables.push(g);return g;}
const dallah=createDallah(-2.35,.28,-6,.85);
// date bowl / coffee cups as simple interpretive props at station four
function cylinder(r1,r2,h,mat,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,32),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m;}
const bowlMat=new THREE.MeshStandardMaterial({color:0x8a542d,metalness:.35,roughness:.4});cylinder(.52,.32,.18,bowlMat,-2.4,.38,-22);
for(let i=0;i<7;i++){let d=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshStandardMaterial({color:0x57311f,roughness:.8}));d.scale.set(1,.7,.65);d.position.set(-2.4+Math.cos(i*Math.PI*2/7)*.28,.55,-22+Math.sin(i*Math.PI*2/7)*.28);scene.add(d);}
// End memory hall feature wall and illuminated frame
box(9,4.3,.35,green,0,2.3,-43);box(7.5,3.2,.12,gold,0,2.45,-42.78);box(7.2,2.9,.08,cream,0,2.45,-42.68);
const endTex=loader.load('assets/coffee-item-5.webp');endTex.colorSpace=THREE.SRGBColorSpace;const endArt=new THREE.Mesh(new THREE.PlaneGeometry(6.9,2.65),new THREE.MeshBasicMaterial({map:endTex}));endArt.position.set(0,2.48,-42.6);scene.add(endArt);endArt.userData.item=items[4];interactables.push(endArt);
// subtle gold ceiling panels
for(let z=-1;z>-43;z-=4)box(7,.035,.055,gold,0,5.28,z,false);
// movement
let yaw=0,pitch=0,locked=false;const keys={};const lookState={left:false,right:false};let lookPointer=null,lastLookX=0,lastLookY=0,lookMoved=false;let moveSpeed=4.2;let targetStop=0;const clock=new THREE.Clock();
function clampCamera(){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-4.35,4.35);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-44,9);camera.position.y=1.68;}
function goStop(i){targetStop=i;const z=[7,-.5,-7.5,-15.5,-23.5,-34][i];camera.position.set(0,1.68,z);yaw=0;pitch=0;camera.rotation.set(0,0,0);updateZone(i);document.querySelectorAll('.nav-dot').forEach((b,j)=>b.classList.toggle('active',j===i));}
function updateZone(i){document.getElementById('zoneNo').textContent=zones[i].sub;document.getElementById('zoneName').textContent=zones[i].name;document.getElementById('zoneHint').textContent=zones[i].hint;}
function showToast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function nearestZone(){const z=camera.position.z;let idx=0;const anchors=[7,-.5,-7.5,-15.5,-23.5,-34];let dist=1e9;anchors.forEach((a,i)=>{if(Math.abs(z-a)<dist){dist=Math.abs(z-a);idx=i;}});updateZone(idx);document.querySelectorAll('.nav-dot').forEach((b,j)=>b.classList.toggle('active',j===idx));}
function openItem(item){if(!item)return;document.getElementById('modalImg').src=item.image;document.getElementById('modalTitle').textContent=item.title;document.getElementById('modalTag').textContent=item.type+' · '+item.context;document.getElementById('modalDesc').textContent=item.desc;document.getElementById('modalFacts').innerHTML=`<div><b>المصدر المرجعي:</b> ${item.source}</div><div><b>الحقوق:</b> ${item.rights}</div><div><b>التدخل البشري:</b> ${item.human}</div><div><b>ملاحظة التوثيق:</b> ${item.note}</div>${item.prompt?`<div><b>وصف المشهد:</b> ${item.prompt}</div>`:''}`;document.getElementById('modal').classList.add('open');}
function clickAt(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(interactables,true);if(hits.length){let obj=hits[0].object;while(obj&&!obj.userData.item)obj=obj.parent;if(obj?.userData.item)openItem(obj.userData.item);}}
renderer.domElement.addEventListener('click',clickAt);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&locked)document.body.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=THREE.MathUtils.clamp(pitch,-.65,.65);camera.rotation.set(pitch,yaw,0);});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});document.addEventListener('keyup',e=>keys[e.code]=false);
// Touch swipe and drag-to-look controls for phones and tablets.
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerdown',e=>{if(locked)return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;lookMoved=false;renderer.domElement.setPointerCapture?.(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(locked||e.pointerId!==lookPointer)return;const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;if(Math.abs(dx)+Math.abs(dy)>2)lookMoved=true;lastLookX=e.clientX;lastLookY=e.clientY;yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-.65,.65);camera.rotation.set(pitch,yaw,0);});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>renderer.domElement.addEventListener(ev,e=>{if(e.pointerId===lookPointer)lookPointer=null;}));
renderer.domElement.addEventListener('click',e=>{if(lookMoved){lookMoved=false;e.stopImmediatePropagation();}},true);
 document.querySelectorAll('[data-look]').forEach(b=>{const k=b.dataset.look;b.addEventListener('pointerdown',e=>{e.preventDefault();lookState[k]=true;b.setPointerCapture?.(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>lookState[k]=false));});
// touch directional controls
const touchState={};document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();touchState[k]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>touchState[k]=false));});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(keys.ArrowLeft||lookState.left)yaw+=dt*1.8;if(keys.ArrowRight||lookState.right)yaw-=dt*1.8;camera.rotation.set(pitch,yaw,0);let f=0,s=0;if(keys.KeyW||keys.ArrowUp||touchState.forward)f+=1;if(keys.KeyS||keys.ArrowDown||touchState.back)f-=1;if(keys.KeyA||touchState.left)s-=1;if(keys.KeyD||touchState.right)s+=1;if(f||s){const dir=new THREE.Vector3(s,0,-f).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);camera.position.addScaledVector(dir,moveSpeed*dt);clampCamera();nearestZone();}dallah.rotation.y+=dt*.08;renderer.render(scene,camera);}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
// UI actions
document.getElementById('startBtn').onclick=()=>{document.getElementById('welcome').classList.add('hide');goStop(0);showToast('استخدم WASD أو أزرار الحركة للتجول');if(innerWidth>700)renderer.domElement.requestPointerLock?.();};
document.querySelectorAll('.nav-dot').forEach(b=>b.onclick=()=>goStop(Number(b.dataset.stop)));
document.getElementById('mapBtn').onclick=()=>showToast('المسار: المدخل ← البن والدلة ← المائدة ← القهوة والتمر ← ذاكرة الضيافة');
document.getElementById('helpBtn').onclick=()=>showToast('الحاسوب: WASD للحركة، الأسهم أو أزرار ↶↷ للالتفات، والماوس للنظر. الهاتف: اسحب داخل المشهد أو استخدم أزرار الحركة والالتفات. انقر على القطعة لعرض بطاقتها.');
document.getElementById('infoBtn').onclick=()=>{const z=camera.position.z;let i=0;const stops=[7,-.5,-7.5,-15.5,-23.5,-34];stops.forEach((v,j)=>{if(Math.abs(z-v)<Math.abs(z-stops[i]))i=j});if(i>0)openItem(items[Math.min(i-1,4)]);else showToast('أهلاً بك في متحف القهوة العربية وإرث الضيافة السعودية');};
document.getElementById('backBtn').onclick=()=>goStop(0);document.getElementById('zoomBtn').onclick=()=>{camera.fov=Math.max(38,camera.fov-7);camera.updateProjectionMatrix();showToast('تم تقريب المشهد');};
document.getElementById('closeModal').onclick=()=>document.getElementById('modal').classList.remove('open');document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')e.currentTarget.classList.remove('open')};
document.getElementById('soundBtn').onclick=()=>showToast('لا يحتوي هذا الإصدار على موسيقى؛ التجربة صامتة افتراضياً.');

window.MUSEUM_READY = true;
