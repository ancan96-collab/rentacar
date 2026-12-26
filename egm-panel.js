/* KiralaGo EGM paneli — index.html içine script ile eklenir. */
(function(){
  'use strict';
  const API='http://127.0.0.1:8765';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function req(path,method='GET',body){
    const opt={method,headers:{'Content-Type':'application/json'}};
    if(body)opt.body=JSON.stringify(body);
    const r=await fetch(API+path,opt);
    let d={};try{d=await r.json()}catch(_){}
    if(!r.ok||d.ok===false)throw new Error(d.error||('Yerel bağlantı hatası: '+r.status));
    return d;
  }
  function notify(msg,bad=false){const e=$('egmMessage');if(e){e.textContent=msg;e.className='egm-message '+(bad?'bad':'good');}}
  function addPanel(){
    if($('egmPage')||!$('nav')||!document.querySelector('main.content'))return !!$('egmPage');
    const nav=$('nav');
    const cap=document.createElement('div');cap.className='nav-caption';cap.textContent='RESMÎ ENTEGRASYON';
    const btn=document.createElement('button');btn.type='button';btn.dataset.page='egm';btn.dataset.short='🛡';btn.textContent='🛡 EGM Bağlantısı';
    nav.append(cap,btn);
    const sec=document.createElement('section');sec.id='egmPage';sec.className='section';
    sec.innerHTML=`<h1>EGM Güvenli Bağlantı</h1><p class="sub">EGM oturumunu başlatın, iki aşamalı doğrulamayı tamamlayın ve bağlantı durumunu izleyin.</p>
      <div class="egm-grid">
       <div class="panel"><div class="egm-head"><div><h2>1 · EGM hesap ayarları</h2><p class="hint">Şifre web uygulamasına veya bulut veritabanına kaydedilmez; bu bilgisayardaki Windows Kimlik Bilgisi Yöneticisi’nde tutulur.</p></div><span class="egm-icon">🔐</span></div>
        <div class="field"><label for="egmIp">EGM IP (Firma Ayarları'ndaki değer)</label><input id="egmIp" inputmode="decimal" autocomplete="off" placeholder="Örn. 88.123.45.67"></div>
        <div class="formgrid"><div class="field"><label for="egmUsername">EGM kullanıcı adı</label><input id="egmUsername" autocomplete="username" placeholder="Kullanıcı adınız"></div><div class="field"><label for="egmPassword">EGM şifresi</label><input id="egmPassword" type="password" autocomplete="new-password" placeholder="EGM şifreniz"></div></div>
        <div class="actions"><button class="btn primary" id="egmSave">Bilgileri güvenli kaydet</button><span class="hint" id="egmSaved"></span></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>2 · EGM oturumunu başlat</h2><p class="hint">Resmî EGM sayfası ayrı Chrome penceresinde açılır. Giriş düğmesine EGM sayfasında siz basarsınız.</p></div><span class="egm-icon">🌐</span></div>
        <div class="actions"><button class="btn primary" id="egmStart">EGM girişini başlat</button><button class="btn" id="egmRefresh">Durumu yenile</button></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>3 · İki aşamalı doğrulama (OTP)</h2><p class="hint">Cep telefonunuzdaki tek kullanımlık kodu girin. Kod yalnızca EGM sayfasına aktarılır ve saklanmaz.</p></div><span class="egm-icon">📱</span></div>
        <div class="field"><label for="egmOtp">Tek kullanımlık OTP kodu</label><input id="egmOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="20" placeholder="Telefonunuzdaki kod"></div>
        <div class="actions"><button class="btn primary" id="egmSendOtp">Kodu EGM sayfasına aktar</button><span class="hint">Son onayı EGM penceresinde tamamlayın.</span></div>
       </div>
       <div class="panel"><div class="egm-head"><div><h2>4 · Oturum durumu</h2><p class="hint">EGM sayfasında girişin tamamlandığını gördüğünüzde onaylayın.</p></div><span class="egm-icon">✓</span></div>
        <div class="egm-status"><span class="egm-dot"></span><div><b id="egmStatus">Yerel yardımcı bekleniyor</b><p id="egmDetail" class="hint">Önce KiralaGo EGM yardımcı programını çalıştırın.</p></div></div>
        <div class="actions"><button class="btn" id="egmConfirm">Oturumum açıldı – onayla</button><a class="btn" href="https://arackiralama.egm.gov.tr/" target="_blank" rel="noopener">EGM sayfasını aç</a></div>
       </div>
      </div><div id="egmMessage" class="egm-message" role="status" aria-live="polite">Güvenlik: OTP kodu hiçbir zaman kaydedilmez.</div>
      <div class="note">Bilgi: KiralaGo, EGM'nin resmî güvenlik adımlarını atlamaz. Kullanıcı adı/şifre doldurulsa bile giriş ve OTP doğrulamasını EGM sayfasında siz tamamlarsınız. EGM ekranı değişirse otomatik alan tanıma çalışmayabilir; kodu doğrudan EGM sayfasına yazabilirsiniz.</div>`;
    document.querySelector('main.content').appendChild(sec);
    const style=document.createElement('style');style.textContent=`#egmPage .egm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#egmPage .panel{margin:0}#egmPage .egm-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:14px}#egmPage .egm-head h2{margin:0 0 5px;font-size:15px;color:#1c304a}#egmPage .egm-icon{font-size:24px;background:#edf4ff;border-radius:12px;padding:9px}#egmPage .egm-status{display:flex;gap:12px;align-items:center;padding:13px;background:#f5f8fc;border:1px solid #e6edf5;border-radius:10px}#egmPage .egm-status p{margin:4px 0 0}#egmPage .egm-dot{width:11px;height:11px;flex:0 0 11px;border-radius:50%;background:#d18a21;box-shadow:0 0 0 4px #d18a2120}#egmPage .egm-message{margin-top:14px;padding:11px 13px;border-radius:9px;background:#eef5ff;color:#315b8e;font-size:12px}#egmPage .egm-message.good{background:#edf8f2;color:#246b4d}#egmPage .egm-message.bad{background:#fff1ef;color:#a33e39}@media(max-width:760px){#egmPage .egm-grid{grid-template-columns:1fr}}`;document.head.appendChild(style);
    btn.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();showPage();},{capture:true});
    $('egmSave').onclick=saveSettings;$('egmStart').onclick=startEGM;$('egmRefresh').onclick=refreshStatus;$('egmSendOtp').onclick=sendOtp;$('egmConfirm').onclick=confirmSession;
    refreshStatus();return true;
  }
  function showPage(){document.querySelectorAll('main.content .section').forEach(s=>s.classList.toggle('active',s===$('egmPage')));document.querySelectorAll('#nav button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page==='egm'));window.scrollTo({top:0,behavior:'smooth'});refreshStatus();}
  async function saveSettings(){const egmIp=$('egmIp').value.trim(),username=$('egmUsername').value.trim(),password=$('egmPassword').value;if(!egmIp||!username||!password)return notify('EGM IP, kullanıcı adı ve şifreyi girin.',true);try{const d=await req('/egm/settings','POST',{egmIp,username,password});$('egmPassword').value='';$('egmSaved').textContent='✓ Güvenli olarak kaydedildi';notify(d.message);refreshStatus()}catch(e){notify(e.message,true)}}
  async function startEGM(){try{const d=await req('/egm/start','POST',{});notify(d.message);setTimeout(refreshStatus,800)}catch(e){notify(e.message,true)}}
  async function sendOtp(){const otp=$('egmOtp').value.trim();if(!otp)return notify('OTP kodunu girin.',true);try{const d=await req('/egm/otp','POST',{otp});$('egmOtp').value='';notify(d.message);setTimeout(refreshStatus,700)}catch(e){notify(e.message,true)}}
  async function confirmSession(){try{const d=await req('/egm/check','POST',{});notify(d.message);setTimeout(refreshStatus,700)}catch(e){notify(e.message,true)}}
  async function refreshStatus(){try{const d=await req('/egm/status');$('egmStatus').textContent=d.status;$('egmDetail').textContent=d.detail;$('egmIp').value=$('egmIp').value||d.egmIp||'';$('egmUsername').value=$('egmUsername').value||d.username||'';$('egmStatus').parentElement.querySelector('.egm-dot').style.background=d.status.includes('onaylandı')?'#16845b':d.status.includes('Kontrol')?'#c34b45':'#d18a21';}catch(e){$('egmStatus').textContent='Yerel yardımcıya bağlanılamadı';$('egmDetail').textContent='kiralago_egm_bridge.py çalıştırılmalı. '+e.message;}}
  function boot(){if(addPanel())return;let n=0;const t=setInterval(()=>{n++;if(addPanel()||n>40)clearInterval(t)},500)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
