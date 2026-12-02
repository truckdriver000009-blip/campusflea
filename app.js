const API = "/api";
const $ = (s) => document.querySelector(s);
const eventGrid = $("#eventGrid");
let activeCategory = "All";
let modalMode = null;
let selectedEvent = null;
let currentUser = null;

const icons = {Cultural:"🎭",Technical:"💻",Sports:"⚽",Workshop:"✏️"};
const fmtDate = d => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
async function api(path, options={}) {
  const res = await fetch(API+path,{headers:{"Content-Type":"application/json"},credentials:"same-origin",...options});
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function field(name,label,type="text",required=true,extra=""){
  return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" ${required?"required":""} ${extra}></label>`;
}
function selectField(name,label,options){
  return `<label class="field"><span>${label}</span><select name="${name}" required>${options.map(x=>`<option value="${x}">${x}</option>`).join("")}</select></label>`;
}
function openModal(mode,event=null){
  modalMode=mode;selectedEvent=event;$("#formMessage").textContent="";$("#formMessage").className="form-message";
  const fields=$("#modalFields"),title=$("#modalTitle"),intro=$("#modalIntro"),submit=$("#modalSubmit");
  if(mode==="register"){
    title.textContent="Save your spot.";intro.textContent=`Register for ${event.title}.`;submit.textContent="Confirm registration ↗";
    fields.innerHTML=field("name","Full name")+field("email","College email","email")+field("studentId","Student ID");
  }else if(mode==="create"){
    title.textContent="Create something great.";intro.textContent="Submit your event for admin approval.";submit.textContent="Submit event ↗";
    fields.innerHTML=field("title","Event name")+selectField("category","Category",["Cultural","Technical","Sports","Workshop"])+
      `<label class="field"><span>Description</span><textarea name="description" required></textarea></label>`+
      field("date","Event date","date")+field("time","Event time","time")+field("venue","Venue")+
      field("capacity","Maximum participants","number",true,'min="1" value="100"');
  }else if(mode==="login"){
    title.textContent="Welcome back.";intro.textContent="Log in to your CampusFlea account.";submit.textContent="Log in ↗";
    fields.innerHTML=field("email","Email address","email")+field("password","Password","password")+
      '<p class="switch-mode">New here? <a href="#" data-switch="signup">Create an account</a></p>';
  }else if(mode==="signup"){
    title.textContent="Join CampusFlea.";intro.textContent="Create your student account.";submit.textContent="Create account ↗";
    fields.innerHTML=field("name","Full name")+field("email","College email","email")+field("studentId","Student ID")+field("password","Password (min. 8 characters)","password",true,'minlength="8"');
  }
  $("#modalBackdrop").classList.add("show");
}
function closeModal(){$("#modalBackdrop").classList.remove("show")}
async function loadEvents(){
  const search=encodeURIComponent($("#searchInput").value.trim());
  try{
    const {events}=await api(`/events?category=${encodeURIComponent(activeCategory)}&search=${search}`);
    $("#statEvents").textContent=String(events.length).padStart(2,"0");
    eventGrid.innerHTML=events.length?events.map(e=>`
      <article class="event-card">
        <div class="event-photo" data-image="${escapeHtml(e.image || "")}"><span class="event-tag">${icons[e.category]||"✦"} ${escapeHtml(e.category)}</span></div>
        <div class="event-body"><div class="event-date">${escapeHtml(fmtDate(e.event_date))} · ${escapeHtml(e.event_time)}</div>
          <h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.description)}</p>
          <div class="event-meta"><span>⌖ ${escapeHtml(e.venue)}</span><span>◉ ${escapeHtml(e.registered)}/${escapeHtml(e.capacity)} joined</span></div>
          <div class="event-footer"><span class="spots">${Math.max(0,Number(e.capacity)-Number(e.registered))} spots left</span><button class="register-link" data-register="${escapeHtml(e.id)}">Register ↗</button></div>
        </div></article>`).join(""):'<div class="empty">No events found. Try another category or search.</div>';
    // Set images via the DOM (not inline HTML) and only allow https URLs
    document.querySelectorAll(".event-photo[data-image]").forEach(el=>{
      const url=el.dataset.image;
      if(/^https:\/\//i.test(url)) el.style.backgroundImage=`url("${encodeURI(url).replace(/"/g,"%22")}")`;
    });
  }catch(e){eventGrid.innerHTML=`<div class="empty">${escapeHtml(e.message)}</div>`}
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadClubs(){
  try{const {clubs}=await api("/clubs");$("#clubGrid").innerHTML=clubs.map(c=>`
    <article class="club-card"><div class="club-icon">${icons[c.category]||"✦"}</div><div><h3>${escapeHtml(c.name)}</h3>
    <p>${escapeHtml(c.description)}</p><small>${escapeHtml(c.members)} MEMBERS · ${escapeHtml(String(c.category||"").toUpperCase())}</small></div></article>`).join("")}
  catch(e){$("#clubGrid").innerHTML='<div class="empty">Club information is currently unavailable.</div>'}
}
async function updateUser(){
  try{const data=await api("/auth/me");currentUser=data.user;
    $("#loginBtn").textContent=currentUser?`Hi, ${currentUser.name.split(" ")[0]}`:"Log in";
    $("#organizeBtn").textContent=currentUser?"Organizer dashboard ↗":"Organize an event ↗";
  }catch{}
}
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));loadEvents()});
$("#searchInput").addEventListener("input",()=>{clearTimeout(window.searchTimer);window.searchTimer=setTimeout(loadEvents,220)});
eventGrid.addEventListener("click",e=>{const b=e.target.closest("[data-register]");if(!b)return;const eventId=b.dataset.register;api(`/events/${eventId}`).then(({event})=>openModal("register",event)).catch(err=>toast(err.message))});
$("#modalFields").addEventListener("click",e=>{const a=e.target.closest("[data-switch]");if(!a)return;e.preventDefault();openModal(a.dataset.switch)});
$("#loginBtn").addEventListener("click",async()=>{
  if(!currentUser){openModal("login");return}
  if(confirm("Log out of CampusFlea?")){
    try{await api("/auth/logout",{method:"POST"})}catch(err){toast(err.message);return}
    currentUser=null;$("#loginBtn").textContent="Log in";$("#organizeBtn").textContent="Organize an event ↗";toast("Logged out.");
  }
});
["organizeBtn","heroOrganize","bandOrganize"].forEach(id=>$("#"+id).addEventListener("click",()=>{
  if(!currentUser){openModal("login");$("#formMessage").textContent="Log in with an organizer or admin account to submit an event.";return}
  if(["organizer","admin"].includes(currentUser.role)){openModal("create")}else toast("Event creation is available to organizer accounts.");
}));
$("#modalClose").addEventListener("click",closeModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#modalForm").addEventListener("submit",async e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());const msg=$("#formMessage"),btn=$("#modalSubmit");btn.disabled=true;msg.textContent="";
  try{
    let result;
    if(modalMode==="register") result=await api(`/events/${selectedEvent.id}/register`,{method:"POST",body:JSON.stringify(data)});
    if(modalMode==="create") result=await api("/events",{method:"POST",body:JSON.stringify(data)});
    if(modalMode==="login"){result=await api("/auth/login",{method:"POST",body:JSON.stringify(data)});currentUser=result.user;await updateUser()}
    if(modalMode==="signup"){result=await api("/auth/register",{method:"POST",body:JSON.stringify(data)});currentUser=result.user;await updateUser()}
    msg.className="form-message success";msg.textContent=result.message||"You're all set!";
    if(modalMode==="register"||modalMode==="create"){e.target.reset();loadEvents()}
    setTimeout(closeModal,1300);
  }catch(err){msg.className="form-message error";msg.textContent=err.message}
  finally{btn.disabled=false}
});
$("#menuToggle").addEventListener("click",()=>$("#navLinks").classList.toggle("open"));
$("#navLinks").addEventListener("click",e=>{if(e.target.tagName==="A")$("#navLinks").classList.remove("open")});
Promise.all([loadEvents(),loadClubs(),updateUser()]);
