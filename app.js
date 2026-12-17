const STORAGE_KEY = "cinelivre_catalog_v1";
const starterFilms = [
  {id:"demo-1",title:"Primeira sessão em breve",genre:"Clássico",year:"",description:"Estamos selecionando filmes completos e verificando as condições de exibição de cada obra. Os títulos serão liberados quando os direitos estiverem confirmados.",poster:"",watchUrl:"",rights:false},
  {id:"demo-2",title:"Cinema independente",genre:"Documentário",year:"",description:"Espaço reservado para produções independentes com autorização documentada para exibição no CineLivre.",poster:"",watchUrl:"",rights:false},
  {id:"demo-3",title:"Novas histórias",genre:"Animação",year:"",description:"Em breve: animações com licença compatível com a forma de exibição e eventual monetização da plataforma.",poster:"",watchUrl:"",rights:false},
  {id:"demo-4",title:"Clássicos do cinema",genre:"Drama",year:"",description:"Nossa curadoria está pesquisando obras clássicas e verificando o domínio público conforme o território aplicável.",poster:"",watchUrl:"",rights:false}
];
let films = loadFilms();
let activeGenre = "Todos";
const grid = document.getElementById("catalogGrid");
const search = document.getElementById("searchInput");
const count = document.getElementById("catalogCount");
const empty = document.getElementById("emptyState");
function loadFilms(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));return Array.isArray(saved)?saved:starterFilms.slice()}catch{return starterFilms.slice()}}
function saveFilms(){localStorage.setItem(STORAGE_KEY,JSON.stringify(films))}
function safe(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const term=search.value.trim().toLowerCase();
 const list=films.filter(f=>(activeGenre==="Todos"||f.genre===activeGenre)&&((f.title+" "+f.description+" "+f.genre).toLowerCase().includes(term)));
 count.textContent=films.length+" título"+(films.length===1?"":"s");
 grid.innerHTML=list.map(f=>`<article class="film-card" data-id="${safe(f.id)}"><div class="poster">${f.poster?`<img src="${safe(f.poster)}" alt="Capa de ${safe(f.title)}" loading="lazy" onerror="this.remove()">`:`<span class="poster-placeholder">▶</span>`}<span class="status">${f.rights?"EXIBIÇÃO AUTORIZADA":"EM CURADORIA"}</span></div><div class="film-info"><div class="film-meta">${safe(f.genre)} ${f.year?"• "+safe(f.year):""}</div><h3>${safe(f.title)}</h3><p>${safe(f.description.slice(0,105))}${f.description.length>105?"…":""}</p></div></article>`).join("");
 empty.hidden=list.length>0;
 grid.querySelectorAll(".film-card").forEach(card=>card.addEventListener("click",()=>showDetails(card.dataset.id)));
}
function showDetails(id){
 const f=films.find(x=>x.id===id);if(!f)return;
 const content=document.getElementById("detailsContent");
 content.innerHTML=`<span class="eyebrow">${safe(f.genre)} ${f.year?"• "+safe(f.year):""}</span><h2>${safe(f.title)}</h2>${f.poster?`<img class="detail-poster" src="${safe(f.poster)}" alt="">`:""}<p>${safe(f.description)}</p><p><strong>Situação:</strong> ${f.rights?"Direitos marcados como verificados pelo administrador.":"Em curadoria — reprodução ainda não liberada."}</p>${f.rights&&f.watchUrl?`<a class="primary-btn" href="${safe(f.watchUrl)}" target="_blank" rel="noopener noreferrer">Assistir na fonte autorizada ↗</a>`:`<p class="muted">Este título ainda não possui autorização registrada para reprodução nesta plataforma.</p>`}`;
 document.getElementById("detailsDialog").showModal();
}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-genre]");if(!b)return;activeGenre=b.dataset.genre;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
search.addEventListener("input",render);
document.getElementById("adminOpen").addEventListener("click",()=>{renderAdmin();document.getElementById("adminDialog").showModal()});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
document.getElementById("filmForm").addEventListener("submit",e=>{
 e.preventDefault();const form=e.currentTarget;const data=new FormData(form);
 const watchUrl=String(data.get("watchUrl")||"").trim();
 const poster=String(data.get("poster")||"").trim();
 const rights=Boolean(data.get("rights"))&&Boolean(watchUrl);
 if(watchUrl&&!/^https:\/\//i.test(watchUrl)){alert("Use um link HTTPS para a fonte oficial.");return}
 if(poster&&!/^https:\/\//i.test(poster)){alert("Use um link HTTPS para a imagem.");return}
 films.unshift({id:"film-"+Date.now(),title:String(data.get("title")).trim(),genre:String(data.get("genre")),year:String(data.get("year")||""),description:String(data.get("description")).trim(),poster,watchUrl,rights});
 saveFilms();form.reset();render();renderAdmin();alert("Título cadastrado. A reprodução só será exibida se os direitos estiverem marcados como verificados e houver um link oficial."); 
});
function renderAdmin(){document.getElementById("adminList").innerHTML=films.map(f=>`<div class="admin-row"><span>${safe(f.title)} — ${f.rights?"Autorizado":"Pendente"}</span><button data-delete="${safe(f.id)}" type="button">Excluir</button></div>`).join("");document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Excluir este título do catálogo neste navegador?")){films=films.filter(f=>f.id!==b.dataset.delete);saveFilms();render();renderAdmin()}}))}
document.getElementById("year").textContent=new Date().getFullYear();
render();