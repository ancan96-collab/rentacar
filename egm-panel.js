/* KiralaGo EGM paneli v2.2 — index.html içine <script src="./egm-panel.js?v=2"> ile eklenir. */
(function(){
  'use strict';
  const API='http://127.0.0.1:8765';
  const TK='kgEgmToken';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getToken=()=>{try{return localStorage.getItem(TK)||''}catch(_){return ''}};
  const setToken=v=>{try{v?localStorage.setItem(TK,v):localStorage.removeItem(TK)}catch(_){}};
  async function req(path,method='GET',body){
    const headers={'Content-Type':'application/json','X-KG-Token':getToken()};
    const opt={method,headers};
    if(body)opt.body=JSON.stringify(body);
    let r;
    try{r=await fetch(API+path,opt)}catch(_){throw new Error('NOBRIDGE')}
    let d={};try{d=await r.json()}catch(_){}
    if(r.status===401)throw new Error('TOKEN');
    if(!r.ok||d.ok===false)throw new Error(d.error||('Yerel bağlantı hatası: '+r.status));
    return d;
  }
  function notify(msg,bad=false){const e=$('egmMessage');if(e){e.textContent=msg;e.className='egm-message '+(bad?'bad':'good');}}
  function fail(e){
    if(e.message==='TOKEN'){notify('Bağlantı anahtarı eksik veya hatalı. Köprü penceresindeki anahtarı yukarıdaki kutuya yapıştırın.',true);}
    else if(e.message==='NOBRIDGE'){notify('Yerel yardımcıya ulaşılamadı. KiralaGo_EGM_Baslat.bat çalışıyor mu? Chrome izin sorarsa “İzin ver” deyin.',true);}
    else notify(e.message,true);
  }

  let tabsSaved=null,prevG=null;
  function addNav2(){
    const nav2=$('nav2');
    if(!nav2)return false;
    if($('egmNav2'))return true;
    const b=document.createElement('button');b.type='button';b.id='egmNav2';
    b.innerHTML='<span class="ni">🛡</span><span class="nt">EGM Bağlantısı</span>';
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showPage();});
    nav2.appendChild(b);
    return true;
  }
  function leaveEgm(){
    const pg=$('egmPage');if(pg)pg.classList.remove('active');
    const nb=$('egmNav2');if(nb)nb.classList.remove('active');
    const tabs=$('tabs2');if(tabs&&tabsSaved){tabs.style.display=tabsSaved.d;tabsSaved=null;}
    const g=prevG;prevG=null;
    setTimeout(()=>{const n2=$('nav2');if(!n2||!g)return;
      if(!n2.querySelector('button.active')){const t=n2.querySelector('button[data-g="'+g+'"]');if(t)t.classList.add('active');}},60);
  }
  function addPanel(){
    if($('egmPage')||!$('nav')||!document.querySelector('main.content'))return !!$('egmPage');
    const nav=$('nav');
    const cap=document.createElement('div');cap.className='nav-caption';cap.textContent='RESMÎ ENTEGRASYON';
    const btn=document.createElement('button');btn.type='button';btn.dataset.page='egm';btn.dataset.short='🛡';btn.textContent='🛡 EGM Bağlantısı';
    nav.append(cap,btn);
    addNav2();
    const sec=document.createElement('section');sec.id='egmPage';sec.className='section';
    sec.innerHTML=`<h1>EGM Güvenli Bağlantı</h1><p class="sub">EGM oturumunu başlatın, iki aşamalı doğrulamayı tamamlayın ve bağlantı durumunu izleyin.</p>
      <div class="egm-grid">
       <div class="panel"><div class="egm-head"><div><h2>0 · Yerel yardımcı bağlantısı</h2><p class="hint">KiralaGo_EGM_Baslat.bat penceresinde görünen “bağlantı anahtarını” buraya bir kez yapıştırın.</p></div><span class="egm-icon">🔗</span></div>
        <div class="field"><label for="egmToken">Bağlantı anahtarı</label><input id="egmToken" type="password" autocomplete="off" placeholder="Köprü penceresindeki anahtar"></div>
        <div class="actions"><button class="btn primary" id="egmTokenSave">Anahtarı kaydet</button><span class="hint" id="egmTokenInfo"></span></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>1 · EGM hesap ayarları</h2><p class="hint">Şifre web uygulamasına veya bulut veritabanına kaydedilmez; bu bilgisayardaki Windows Kimlik Bilgisi Yöneticisi’nde tutulur.</p></div><span class="egm-icon">🔐</span></div>
        <div class="formgrid"><div class="field"><label for="egmUsername">EGM kullanıcı adı</label><input id="egmUsername" autocomplete="username" placeholder="Kullanıcı adınız"></div><div class="field"><label for="egmPassword">EGM şifresi</label><input id="egmPassword" type="password" autocomplete="new-password" placeholder="EGM şifreniz"></div></div>
        <div class="actions"><button class="btn primary" id="egmSave">Bilgileri güvenli kaydet</button><button class="btn" id="egmForget">Kayıtlı bilgileri sil</button><span class="hint" id="egmSaved"></span></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>2 · EGM oturumunu başlat</h2><p class="hint">Resmî EGM sayfası ayrı Chrome penceresinde açılır. Giriş düğmesine EGM sayfasında siz basarsınız.</p></div><span class="egm-icon">🌐</span></div>
        <div class="actions"><button class="btn primary" id="egmStart">EGM girişini başlat</button><button class="btn" id="egmRefresh">Durumu yenile</button></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>3 · İki aşamalı doğrulama (OTP)</h2><p class="hint">Cep telefonunuzdaki tek kullanımlık kodu girin. Kod yalnızca EGM sayfasına aktarılır ve saklanmaz.</p></div><span class="egm-icon">📱</span></div>
        <div class="field"><label for="egmOtp">Tek kullanımlık OTP kodu</label><input id="egmOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="20" placeholder="Telefonunuzdaki kod"></div>
        <div class="actions"><button class="btn primary" id="egmSendOtp">Kodu EGM sayfasına aktar</button><span class="hint">Son onayı EGM penceresinde tamamlayın.</span></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>4 · Oturum durumu</h2><p class="hint">Girişi EGM sayfasında tamamladıktan sonra “Oturumu kontrol et”e basın.</p></div><span class="egm-icon">✓</span></div>
        <div class="egm-status"><span class="egm-dot"></span><div><b id="egmStatus">Yerel yardımcı bekleniyor</b><p id="egmDetail" class="hint">Önce KiralaGo_EGM_Baslat.bat dosyasını çalıştırın.</p></div></div>
        <div class="actions"><button class="btn" id="egmConfirm">Oturumu kontrol et</button><a class="btn" href="https://arackiralama.egm.gov.tr/" target="_blank" rel="noopener">EGM sayfasını aç</a></div>
       </div>
       <div class="panel egm-wide"><div class="egm-head"><div><h2>5 · KABİS araç ekle / sil hazırlığı</h2><p class="hint">Bu düğmeler EGM'ye kayıt GÖNDERMEZ. EGM penceresindeki formu doldurur veya işaretler; son düğmeye (ARACI KAYDET / SEÇİLENLERİ SİL) siz basarsınız. EGM girişi yapılmış ve KABİS anasayfası açık olmalıdır.</p></div><span class="egm-icon">🚘</span></div>
        <div class="actions"><button class="btn" id="egmVehReload">Araç listesini yenile</button><button class="btn primary" id="egmVehAdd">Seçili aracı ekleme formuna hazırla</button><button class="btn" id="egmVehDel">Seçili araçları silme için işaretle</button><button class="btn" id="egmVehResult">EGM sayfasındaki sonucu oku</button></div>
        <div id="egmVehList" style="overflow:auto;max-height:340px;margin-top:10px"></div>
        <p class="hint" style="margin-top:8px">Ekleme için tek araç, silme için bir veya birkaç araç seçin. KABİS yalnızca “Boş araçlar” listesindekilerin silinmesine izin verir.</p>
        <div class="hint" id="egmEvents" style="margin-top:6px;white-space:pre-line"></div>
       </div>
      </div><div id="egmMessage" class="egm-message" role="status" aria-live="polite">Güvenlik: OTP kodu hiçbir zaman kaydedilmez.</div>
      <div class="note">Bilgi: KiralaGo, EGM'nin resmî güvenlik adımlarını atlamaz. Kullanıcı adı/şifre doldurulsa bile giriş ve OTP doğrulamasını EGM sayfasında siz tamamlarsınız. EGM ekranı değişirse otomatik alan tanıma çalışmayabilir; kodu doğrudan EGM sayfasına yazabilirsiniz. “Oturumu kontrol et” tahmini bir kontroldür.</div>`;
    document.querySelector('main.content').appendChild(sec);
    const style=document.createElement('style');style.textContent=`#egmPage .egm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#egmPage .panel{margin:0}#egmPage .egm-wide{grid-column:1/-1}#egmPage table.egm-veh{width:100%;border-collapse:collapse;font-size:12.5px}#egmPage table.egm-veh th,#egmPage table.egm-veh td{padding:6px 8px;border-bottom:1px solid #e6edf5;text-align:left}#egmPage .egm-warn{color:#a33e39}#egmPage .egm-okc{color:#246b4d}#egmPage .egm-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:14px}#egmPage .egm-head h2{margin:0 0 5px;font-size:15px;color:#1c304a}#egmPage .egm-icon{font-size:24px;background:#edf4ff;border-radius:12px;padding:9px}#egmPage .egm-status{display:flex;gap:12px;align-items:center;padding:13px;background:#f5f8fc;border:1px solid #e6edf5;border-radius:10px}#egmPage .egm-status p{margin:4px 0 0}#egmPage .egm-dot{width:11px;height:11px;flex:0 0 11px;border-radius:50%;background:#d18a21;box-shadow:0 0 0 4px #d18a2120}#egmPage .egm-message{margin-top:14px;padding:11px 13px;border-radius:9px;background:#eef5ff;color:#315b8e;font-size:12px}#egmPage .egm-message.good{background:#edf8f2;color:#246b4d}#egmPage .egm-message.bad{background:#fff1ef;color:#a33e39}@media(max-width:760px){#egmPage .egm-grid{grid-template-columns:1fr}}`;document.head.appendChild(style);
    btn.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();showPage();},{capture:true});
    nav.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-page]');if(b&&b.dataset.page!=='egm')leaveEgm();});
    $('egmToken').value=getToken();
    $('egmTokenInfo').textContent=getToken()?'✓ Anahtar kayıtlı':'';
    $('egmTokenSave').onclick=saveToken;$('egmSave').onclick=saveSettings;$('egmForget').onclick=forget;
    $('egmStart').onclick=startEGM;$('egmRefresh').onclick=refreshStatus;$('egmSendOtp').onclick=sendOtp;$('egmConfirm').onclick=confirmSession;
    $('egmVehReload').onclick=renderVehicles;$('egmVehAdd').onclick=vehAdd;$('egmVehDel').onclick=vehDel;$('egmVehResult').onclick=vehResult;
    renderVehicles();refreshStatus();return true;
  }
  function showPage(){
    addNav2();
    const n2=$('nav2'),tabs=$('tabs2');
    if(n2&&!prevG){const a=n2.querySelector('button.active:not(#egmNav2)');if(a)prevG=a.dataset.g||null;}
    document.querySelectorAll('main.content .section').forEach(s=>s.classList.toggle('active',s===$('egmPage')));
    document.querySelectorAll('#nav button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page==='egm'));
    if(n2)n2.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.id==='egmNav2'));
    if(tabs){if(!tabsSaved)tabsSaved={d:tabs.style.display};tabs.style.display='none';}
    window.scrollTo({top:0,behavior:'smooth'});renderVehicles();refreshStatus();
  }
  function saveToken(){const v=$('egmToken').value.trim();setToken(v);$('egmTokenInfo').textContent=v?'✓ Anahtar kaydedildi':'Anahtar silindi';refreshStatus();}
  async function saveSettings(){const username=$('egmUsername').value.trim(),password=$('egmPassword').value;if(!username||!password)return notify('Kullanıcı adı ve şifreyi girin.',true);try{const d=await req('/egm/settings','POST',{username,password});$('egmPassword').value='';$('egmSaved').textContent='✓ Güvenli olarak kaydedildi';notify(d.message);refreshStatus()}catch(e){fail(e)}}
  async function forget(){if(!confirm('Kayıtlı EGM kullanıcı adı ve şifresi bu bilgisayardan silinsin mi?'))return;try{const d=await req('/egm/forget','POST',{});$('egmUsername').value='';$('egmSaved').textContent='';notify(d.message);refreshStatus()}catch(e){fail(e)}}
  async function startEGM(){try{const d=await req('/egm/start','POST',{});notify(d.message);setTimeout(refreshStatus,1500)}catch(e){fail(e)}}
  async function sendOtp(){const otp=$('egmOtp').value.trim();if(!otp)return notify('OTP kodunu girin.',true);try{const d=await req('/egm/otp','POST',{otp});$('egmOtp').value='';notify(d.message);setTimeout(refreshStatus,900)}catch(e){fail(e)}}
  async function confirmSession(){try{const d=await req('/egm/check','POST',{});notify(d.message);setTimeout(refreshStatus,900)}catch(e){fail(e)}}
  async function refreshStatus(){
    const dot=$('egmStatus')&&$('egmStatus').parentElement.querySelector('.egm-dot');
    try{
      const d=await req('/egm/status');
      $('egmStatus').textContent=d.status;$('egmDetail').textContent=d.detail;
      if(!$('egmUsername').value&&d.username)$('egmUsername').value=d.username;
      if(dot)dot.style.background=d.level==='ok'?'#16845b':d.level==='bad'?'#c34b45':'#d18a21';
      const ev=$('egmEvents');if(ev)ev.textContent=(d.events&&d.events.length)?'Son EGM / yardımcı mesajları:\n'+d.events.slice().reverse().join('\n'):'';
    }catch(e){
      if(dot)dot.style.background='#c34b45';
      if(e.message==='TOKEN'){$('egmStatus').textContent='Bağlantı anahtarı gerekli';$('egmDetail').textContent='Köprü çalışıyor. Penceredeki anahtarı 0. kutuya yapıştırıp kaydedin.';}
      else if(e.message==='NOBRIDGE'){$('egmStatus').textContent='Yerel yardımcıya bağlanılamadı';$('egmDetail').textContent='KiralaGo_EGM_Baslat.bat çalıştırılmalı. Chrome “yerel ağ erişimi” izni sorarsa izin verin.';}
      else{$('egmStatus').textContent='Hata';$('egmDetail').textContent=e.message;}
    }
  }

  const PLATE_OK=/^(0[1-9]|[1-7]\d|8[01])[A-Z]{1,4}\d{1,5}$/, TESCIL_OK=/^[A-Z0-9]{6,12}$/;
  const normPlate=s=>String(s||'').replace(/[\s\-_.]/g,'').replace(/[ıİ]/g,'I').toUpperCase();
  const tescilOf=v=>(String(v.registrationSerial||'')+String(v.registrationNo||'')).replace(/[\s\-]/g,'').replace(/[ıİ]/g,'I').toUpperCase();
  function vehicles(){try{return (typeof db!=='undefined'&&db&&Array.isArray(db.vehicles))?db.vehicles:[]}catch(_){return []}}
  function renderVehicles(){
    const box=$('egmVehList');if(!box)return;
    const list=vehicles();
    if(!list.length){box.innerHTML='<p class="hint">Araç listesi henüz yüklenmedi veya araç kaydı yok. Veriler yüklenince “Araç listesini yenile”ye basın.</p>';return}
    box.innerHTML='<table class="egm-veh"><thead><tr><th></th><th>Plaka</th><th>Marka / Model</th><th>Durum</th><th>Tescil seri+no</th><th>KABİS uygunluğu</th></tr></thead><tbody>'+list.map((v,i)=>{
      const pl=normPlate(v.plate),tc=tescilOf(v),okP=PLATE_OK.test(pl),okT=TESCIL_OK.test(tc);
      const note=okP&&okT?'<span class="egm-okc">✓ hazır</span>':'<span class="egm-warn">'+(okP?'':'plaka biçimi ')+(okT?'':'tescil eksik/hatalı')+'</span>';
      return `<tr><td><input type="checkbox" class="egmVehChk" data-i="${i}"></td><td><b>${esc(pl||v.plate)}</b></td><td>${esc(v.brand)} ${esc(v.model)}</td><td>${esc(v.status||'')}</td><td>${esc(tc||'—')}</td><td>${note}</td></tr>`}).join('')+'</tbody></table>';
  }
  function checkedVehicles(){const list=vehicles();return Array.from(document.querySelectorAll('#egmVehList .egmVehChk:checked')).map(c=>list[+c.dataset.i]).filter(Boolean)}
  async function vehAdd(){
    const sel=checkedVehicles();if(sel.length!==1)return notify('Ekleme için tam olarak 1 araç seçin.',true);
    const v=sel[0],pl=normPlate(v.plate),tc=tescilOf(v);
    if(!confirm(pl+' için EGM “Araç Ekle” formu hazırlanacak.\nTescil: '+(tc||'—')+'\n\nKayıt GÖNDERİLMEZ; ARACI KAYDET düğmesine EGM penceresinde siz basacaksınız. Devam edilsin mi?'))return;
    try{const d=await req('/egm/arac/ekle','POST',{plaka:pl,tescil:tc});notify(d.message);setTimeout(refreshStatus,2500);setTimeout(refreshStatus,7000)}catch(e){fail(e)}
  }
  async function vehDel(){
    const sel=checkedVehicles();if(!sel.length)return notify('Silme için en az 1 araç seçin.',true);
    const plates=sel.map(v=>normPlate(v.plate));
    if(!confirm('EGM “Araç Sil” ekranında şu araçlar İŞARETLENECEK:\n\n'+plates.join('\n')+'\n\nHiçbir kayıt silinmez; SEÇİLENLERİ SİL düğmesine EGM penceresinde siz basacaksınız. Devam edilsin mi?'))return;
    try{const d=await req('/egm/arac/sil','POST',{plakalar:plates});notify(d.message);setTimeout(refreshStatus,2500);setTimeout(refreshStatus,7000)}catch(e){fail(e)}
  }
  async function vehResult(){try{const d=await req('/egm/arac/sonuc','POST',{});notify(d.message);setTimeout(refreshStatus,1500)}catch(e){fail(e)}}
  function boot(){const go=()=>{if(location.hash==='#egm')setTimeout(showPage,300)};if(addPanel()){addNav2();go();return}let n=0;const t=setInterval(()=>{n++;if(addPanel()||n>40){clearInterval(t);addNav2();go()}},500)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
