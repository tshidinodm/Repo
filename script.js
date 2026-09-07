
const KEY="lavely_gallery_v1";
const defaultItems=[
 {id:1,cat:"Baby Showers",caption:"Elegant baby shower setup",src:"hero-reference.png"},
 {id:2,cat:"Kiddies Decor",caption:"Colourful kiddies celebration",src:"hero-reference.png"},
 {id:3,cat:"Wild Ones",caption:"Wild One birthday theme",src:"hero-reference.png"},
 {id:4,cat:"Birthdays",caption:"Beautiful birthday setup",src:"hero-reference.png"},
 {id:5,cat:"Weddings",caption:"Timeless wedding decor",src:"hero-reference.png"},
 {id:6,cat:"Balloon Garland",caption:"Nude balloon garland",src:"hero-reference.png"}
];
let items=JSON.parse(localStorage.getItem(KEY)||"null")||defaultItems;
function save(){localStorage.setItem(KEY,JSON.stringify(items))}
function toggleMenu(){
 const nav=document.querySelector(".navlinks");
 nav.style.display=nav.style.display==="flex"?"none":"flex";
 if(nav.style.display==="flex"){
   nav.style.position="absolute";nav.style.top="78px";nav.style.left="0";nav.style.right="0";
   nav.style.padding="18px";nav.style.background="#fff";nav.style.flexDirection="column";nav.style.alignItems="center";
   nav.style.borderBottom="1px solid #eee";
 }
}
function render(filter="All"){
 const filters=document.getElementById("filters"), grid=document.getElementById("galleryGrid");
 if(!filters||!grid)return;
 const cats=["All",...new Set(items.map(x=>x.cat))];
 filters.innerHTML=cats.map(c=>`<button class="filter ${c===filter?'active':''}" onclick="render('${c.replaceAll("'","\\'")}')">${c}</button>`).join("");
 const shown=filter==="All"?items:items.filter(x=>x.cat===filter);
 grid.innerHTML=shown.length?shown.map(x=>`<div class="card"><img src="${x.src}" alt="${x.caption}" loading="lazy"><div class="tag">${x.cat}</div></div>`).join(""):`<div class="empty">No projects in this category yet.</div>`;
 renderAdmin();
}
function renderAdmin(){
 const list=document.getElementById("adminList");
 if(!list)return;
 list.innerHTML=items.map(x=>`<div class="admin-row"><span><strong>${x.caption||"Untitled"}</strong> · ${x.cat}</span><button class="danger" onclick="removeItem(${x.id})">Delete</button></div>`).join("");
}
function removeItem(id){items=items.filter(x=>x.id!==id);save();render()}
const uploadForm=document.getElementById("uploadForm");

function resizeImage(file,maxSize=1800,quality=0.82){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=reject;
  reader.onload=()=>{
   const img=new Image();
   img.onerror=reject;
   img.onload=()=>{
    let w=img.naturalWidth,h=img.naturalHeight;
    if(Math.max(w,h)>maxSize){
     if(w>=h){h=Math.round(h*maxSize/w);w=maxSize;}
     else{w=Math.round(w*maxSize/h);h=maxSize;}
    }
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext("2d");
    ctx.drawImage(img,0,0,w,h);
    resolve(canvas.toDataURL("image/jpeg",quality));
   };
   img.src=reader.result;
  };
  reader.readAsDataURL(file);
 });
}

if(uploadForm){
 uploadForm.addEventListener("submit",async e=>{
  e.preventDefault();

  const input=document.getElementById("photos");
  const files=[...input.files];
  const cat=document.getElementById("category").value;
  const cap=document.getElementById("caption").value.trim();

  if(!files.length){
   alert("Please select at least one photo.");
   return;
  }

  const button=uploadForm.querySelector('button[type="submit"]');
  if(button){button.disabled=true;button.textContent="UPLOADING...";}

  try{
   for(const file of files){
    if(!file.type.startsWith("image/")) continue;

    const src=await resizeImage(file);
    items.unshift({
     id:Date.now()+Math.random(),
     cat,
     caption:cap||file.name,
     src
    });
   }

   try{
    save();
   }catch(err){
    console.error(err);
    alert("The photo could not be saved because the browser storage is full. Try fewer photos at a time or smaller images.");
    return;
   }

   e.target.reset();
   render();
   alert("Photo(s) added to the gallery.");
  }catch(err){
   console.error(err);
   alert("The photo could not be processed. Please try another image.");
  }finally{
   if(button){button.disabled=false;button.textContent="UPLOAD TO GALLERY";}
  }
 });
}
function unlockAdmin(){
 const pw=prompt("Owner password:");
 if(pw==="Lavely2026"){
  const panel=document.getElementById("adminPanel");
  if(panel){panel.style.display="block";panel.scrollIntoView({behavior:"smooth"});}
 }else if(pw!==null)alert("Incorrect password.");
}
function sendQuote(e){
 e.preventDefault();
 const text=`Hi Lavely Decor and Events Management, my name is ${document.getElementById("qname").value}. I would like a quote for a ${document.getElementById("qtype").value} on ${document.getElementById("qdate").value}. ${document.getElementById("qdetails").value}`;
 window.open("https://wa.me/27682780028?text="+encodeURIComponent(text),"_blank");
}
render();
document.addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="l")unlockAdmin()});
