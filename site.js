// Page language: Spanish at the root, English in /en/.
const english=document.documentElement.lang==='en';
// Keep the visitor in the same section when switching language.
document.querySelectorAll('.lang-switch a').forEach(a=>a.addEventListener('click',()=>{a.hash=location.hash;}));

// Mobile menu
const menu=document.querySelector('#menu');const nav=document.querySelector('#nav');
const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.querySelector('span').textContent=open?'−':'+';};
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});

// "Proyectos" dropdown
document.addEventListener('click',e=>{document.querySelectorAll('.nav-dropdown[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.nav-dropdown').forEach(d=>d.open=false);});

// Photo viewer: opens an image and lets you move through the others in the same section.
const photoViewer=document.querySelector('#photo-viewer');
if(photoViewer){
 const img=photoViewer.querySelector('img');const caption=photoViewer.querySelector('figcaption');
 const prev=photoViewer.querySelector('.photo-prev');const next=photoViewer.querySelector('.photo-next');
 let group=[];let index=0;
 const show=i=>{
  index=(i+group.length)%group.length;const link=group[index];
  img.src=link.href;img.alt=link.querySelector('img')?.alt||'';
  caption.textContent=group.length>1?`${img.alt} · ${index+1} / ${group.length}`:img.alt;
  prev.hidden=next.hidden=group.length<2;
 };
 document.querySelectorAll('[data-photo]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  const scope=link.closest('section')||document;
  group=[...scope.querySelectorAll('[data-photo]')];
  show(group.indexOf(link));
  photoViewer.showModal();document.body.classList.add('photo-open');
 }));
 prev.addEventListener('click',()=>show(index-1));
 next.addEventListener('click',()=>show(index+1));
 photoViewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1);});
 photoViewer.querySelector('.photo-close').addEventListener('click',()=>photoViewer.close());
 photoViewer.addEventListener('click',event=>{if(event.target===photoViewer){const r=photoViewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)photoViewer.close();}});
 photoViewer.addEventListener('close',()=>{document.body.classList.remove('photo-open');img.removeAttribute('src');});
 // swipe on touch screens
 let startX=null;
 photoViewer.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;},{passive:true});
 photoViewer.addEventListener('touchend',e=>{if(startX===null||group.length<2)return;const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)show(index+(dx<0?1:-1));startX=null;});
}

// Project sub-navigation: highlight the section currently on screen.
const subnavLinks=[...document.querySelectorAll('.subnav a')];
if(subnavLinks.length&&'IntersectionObserver' in window){
 const byId=new Map(subnavLinks.map(a=>[a.hash.slice(1),a]));
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){subnavLinks.forEach(a=>a.removeAttribute('aria-current'));const a=byId.get(entry.target.id);a.setAttribute('aria-current','true');
   // Scroll only the chip row, never the page (scrollIntoView would interrupt the page's own scrolling).
   const bar=a.parentElement;const left=a.offsetLeft-bar.offsetLeft;
   if(left<bar.scrollLeft||left+a.offsetWidth>bar.scrollLeft+bar.clientWidth)bar.scrollTo({left:left-16,behavior:'smooth'});}});
 },{rootMargin:'-45% 0px -50% 0px'});
 byId.forEach((a,id)=>{const el=document.getElementById(id);if(el)observer.observe(el);});
}

// Horizontal video galleries with previous/next buttons
document.querySelectorAll('.reels-grid').forEach((track,index)=>{
 track.id ||= 'video-track-'+index;
 const controls=document.createElement('div');controls.className='gallery-controls';
 controls.innerHTML='<span>'+(english?'Swipe to explore all the videos':'Deslizá para explorar todos los videos')+'</span><div><button type="button" aria-label="'+(english?'Previous videos':'Videos anteriores')+'"><svg class=\"icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19 12H5M11 6l-6 6 6 6\"/></svg></button><button type="button" aria-label="'+(english?'More videos':'Más videos')+'"><svg class=\"icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12h14M13 6l6 6-6 6\"/></svg></button></div>';
 track.before(controls);const [prev,next]=controls.querySelectorAll('button');
 [prev,next].forEach(b=>b.setAttribute('aria-controls',track.id));
 const update=()=>{prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;};
 prev.onclick=()=>track.scrollBy({left:-track.clientWidth*.8,behavior:'smooth'});next.onclick=()=>track.scrollBy({left:track.clientWidth*.8,behavior:'smooth'});
 track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);update();
});

// Only one video plays at a time.
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause();});},true);

// Local-only cover selection, without changing or trimming the video.
if(!english&&['localhost','127.0.0.1'].includes(location.hostname)){
 document.querySelectorAll('.reel video').forEach(video=>{
 const key='portfolio-cover:'+video.querySelector('source').getAttribute('src');
 try{const saved=localStorage.getItem(key);if(saved)video.poster=saved;}catch{}
 const editor=document.createElement('details');editor.className='cover-editor';editor.innerHTML='<summary>Elegir portada</summary><p>Reproducí el video y pausalo en el fotograma que prefieras. La portada se guarda solo en este navegador.</p><button type="button">Usar fotograma actual</button><button type="button" class="reset-cover">Restablecer</button><span role="status"></span>';
 video.after(editor);const status=editor.querySelector('[role=status]');
 editor.querySelector('button').onclick=()=>{if(video.readyState<2){status.textContent='Primero reproducí el video y elegí un momento.';return;}video.pause();const canvas=document.createElement('canvas');canvas.width=360;canvas.height=Math.round(360*video.videoHeight/video.videoWidth);canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);const url=canvas.toDataURL('image/jpeg',.85);try{localStorage.setItem(key,url);video.poster=url;video.load();status.textContent='Portada guardada en este navegador.';}catch{status.textContent='No se pudo guardar la portada. El navegador no tiene espacio disponible.';}};
 editor.querySelector('.reset-cover').onclick=()=>{localStorage.removeItem(key);const source=video.querySelector('source').getAttribute('src');if(source.startsWith('media/francisca/'))video.removeAttribute('poster');else video.poster=source.replace(/\.mp4$/,'.jpg');video.load();status.textContent='Portada original restaurada.';};
 });
}

// Short films: the YouTube player loads only when someone presses play.
document.querySelectorAll('.film-play').forEach(button=>button.addEventListener('click',()=>{
 const box=button.closest('.film-media');const frame=document.createElement('iframe');
 frame.src='https://www.youtube-nocookie.com/embed/'+button.dataset.yt+'?autoplay=1&rel=0&modestbranding=1';
 frame.title=button.getAttribute('aria-label').replace(/^(Reproducir|Play) /,'');
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
 box.classList.add('is-playing');box.append(frame);frame.focus();
}));

// Eventos de video para Google Tag Manager (GA4)
const videosRegistrados = new Set();

function registrarVideo(id, titulo) {
  if (videosRegistrados.has(id)) return; // una vez por carga de página
  videosRegistrados.add(id);
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'portfolio_video_play',
    video_id: id,
    video_title: titulo,
    page_path: location.pathname
  });
}

// Videos HTML5 de los proyectos
document.addEventListener('play', e => {
  const video = e.target;
  if (video.tagName !== 'VIDEO') return;
  const fuente = video.querySelector('source');
  const id = fuente ? fuente.getAttribute('src') : video.currentSrc;
  registrarVideo(id, video.getAttribute('aria-label') || id);
}, true);

// Películas de YouTube (audiovisual)
document.querySelectorAll('.film-play').forEach(button => {
  button.addEventListener('click', () => {
    registrarVideo('youtube:' + button.dataset.yt,
      button.getAttribute('aria-label').replace(/^(Reproducir|Play) /, ''));
  });
});
