const products = [
  {id:"binagol",name:"Special Binagol",category:"Sweet",price:100,unit:"piece",image:"assets/binagol.jpg",tag:"Leyte favorite",description:"A rich taro-based delicacy traditionally steamed in a coconut shell.",priceNote:"Reference: ₱50–₱100 each across published seller listings; sample set at ₱100."},
  {id:"moron",name:"Chocolate Moron",category:"Rice cakes",price:35,unit:"piece",image:"assets/muron.jpg",tag:"Crowd favorite",description:"Chewy glutinous rice and chocolate rolled in fragrant banana leaves.",priceNote:"Reference: ₱175 for 5 pieces from Muron Republik (₱35 each)."},
  {id:"tamalos",name:"Catbalogan Tamalos",category:"Savory",price:35,unit:"piece",image:"assets/tamalos.jpg",tag:"Samar specialty",description:"A savory banana-leaf parcel with a peanut-rich sauce and rice base.",priceNote:"Reference range: around ₱20–₱50 per piece; sample set at ₱35."},
  {id:"suman",name:"Suman / Suman Latik",category:"Rice cakes",price:30,unit:"piece",image:"assets/suman-latik.jpg",tag:"Merienda pick",description:"A comforting banana-leaf-wrapped rice treat; serving and toppings vary by maker.",priceNote:"Seller-set sample price; confirm the exact variety and serving size."},
  {id:"sagmani",name:"Sagmani",category:"Sweet",price:120,unit:"pack",image:"assets/binagol.jpg",tag:"Root-crop treat",description:"A traditional Leyte delicacy made with gabi and coconut milk.",priceNote:"Reference: ₱120 per pack from a Tacloban seller listing."}
];
let activeFilter="All";
let cart=JSON.parse(localStorage.getItem("wf_cart")||"{}");
let extraProducts=JSON.parse(localStorage.getItem("wf_seller_products")||"[]");
const peso=n=>"₱"+Number(n).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
const allProducts=()=>[...products,...extraProducts];
const productGrid=document.getElementById("productGrid");
const cartDrawer=document.getElementById("cartDrawer");
const overlay=document.getElementById("overlay");
const toast=document.getElementById("toast");
let toastTimer;
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
function renderProducts(){
 const query=document.getElementById("searchInput").value.trim().toLowerCase();
 let list=allProducts().filter(p=>(activeFilter==="All"||p.category===activeFilter)&&(`${p.name} ${p.description} ${p.category}`).toLowerCase().includes(query));
 const sort=document.getElementById("sortSelect").value;
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);
 productGrid.innerHTML=list.length?list.map(p=>`<article class="product-card">
  <div class="product-image"><img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy"><span class="product-tag">${escapeHTML(p.tag||p.category)}</span></div>
  <div class="product-info"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description||"Local food listing from a community seller.")}</p>
  <div class="product-meta"><span class="product-price">${peso(p.price)} <small>/ ${escapeHTML(p.unit||"item")}</small></span><button class="add-button" data-add="${escapeHTML(p.id)}">+ Add</button></div></div></article>`).join(""):`<div class="empty-state">No delicacies found. Try another search or category.</div>`;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function saveCart(){localStorage.setItem("wf_cart",JSON.stringify(cart));renderCart()}
function addToCart(id){const p=allProducts().find(x=>x.id===id);if(!p)return;cart[id]=(cart[id]||0)+1;saveCart();showToast(`${p.name} added to your cart`)}
function cartTotal(){return Object.entries(cart).reduce((sum,[id,qty])=>{const p=allProducts().find(x=>x.id===id);return sum+(p?p.price*qty:0)},0)}
function renderCart(){
 const entries=Object.entries(cart).filter(([id,q])=>q>0&&allProducts().some(p=>p.id===id));
 document.getElementById("cartCount").textContent=entries.reduce((s,[,q])=>s+q,0);
 document.getElementById("cartSubtotal").textContent=peso(cartTotal());
 document.getElementById("checkoutTotal").textContent=peso(cartTotal());
 document.getElementById("cartItems").innerHTML=entries.length?entries.map(([id,qty])=>{const p=allProducts().find(x=>x.id===id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${escapeHTML(p.name)}</h4><small>${peso(p.price)} / ${escapeHTML(p.unit||"item")}</small><div class="qty-control"><button data-qty="${id}" data-change="-1" aria-label="Decrease quantity">−</button><b>${qty}</b><button data-qty="${id}" data-change="1" aria-label="Increase quantity">+</button></div></div><div><div class="cart-line-price">${peso(p.price*qty)}</div><button class="remove-item" data-remove="${id}">Remove</button></div></div>`}).join(""):`<div class="cart-empty">Your cart is waiting for something delicious. 🌿<br><br><a href="#shop" id="cartShopLink">Explore delicacies →</a></div>`;
 document.getElementById("checkoutButton").disabled=!entries.length;
 document.getElementById("checkoutButton").style.opacity=entries.length?1:.5;
}
function openCart(){cartDrawer.classList.add("open");overlay.classList.add("show");cartDrawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function closeCart(){cartDrawer.classList.remove("open");overlay.classList.remove("show");cartDrawer.setAttribute("aria-hidden","true");document.body.style.overflow=""}
document.getElementById("filterRow").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("sortSelect").addEventListener("change",renderProducts);
productGrid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add)});
document.getElementById("cartItems").addEventListener("click",e=>{
 const q=e.target.closest("[data-qty]");const r=e.target.closest("[data-remove]");
 if(q){const id=q.dataset.qty;cart[id]=(cart[id]||0)+Number(q.dataset.change);if(cart[id]<=0)delete cart[id];saveCart()}
 if(r){delete cart[r.dataset.remove];saveCart()}
});
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("cartItems").addEventListener("click",e=>{if(e.target.id==="cartShopLink")closeCart()});
const menuToggle=document.getElementById("menuToggle"),mainNav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open))});
mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false")}));
const checkoutModal=document.getElementById("checkoutModal");
document.getElementById("checkoutButton").addEventListener("click",()=>{if(!Object.keys(cart).length)return;closeCart();checkoutModal.classList.add("show");document.getElementById("orderResult").textContent=""});
document.getElementById("closeCheckout").addEventListener("click",()=>checkoutModal.classList.remove("show"));
checkoutModal.addEventListener("click",e=>{if(e.target===checkoutModal)checkoutModal.classList.remove("show")});
document.getElementById("checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();const data=new FormData(e.target);const lines=Object.entries(cart).map(([id,qty])=>{const p=allProducts().find(x=>x.id===id);return p?`${p.name} × ${qty} — ${peso(p.price*qty)}`:""}).filter(Boolean);
 const order={reference:"WFH-"+Date.now().toString().slice(-7),customer:data.get("name"),phone:data.get("phone"),address:data.get("address"),note:data.get("note"),items:lines,total:cartTotal(),createdAt:new Date().toISOString()};
 const orders=JSON.parse(localStorage.getItem("wf_demo_orders")||"[]");orders.push(order);localStorage.setItem("wf_demo_orders",JSON.stringify(orders));
 document.getElementById("orderResult").innerHTML=`<b>Demo order created: ${order.reference}</b><br>${lines.map(escapeHTML).join("<br>")}<br><br>Subtotal: <b>${peso(order.total)}</b><br><br>This order is saved only in this browser. No payment was collected and no seller was notified.`;
 cart={};saveCart();e.target.reset();
});
document.getElementById("sellerForm").addEventListener("submit",e=>{
 e.preventDefault();const d=new FormData(e.target);const id="seller-"+Date.now();
 const p={id,name:d.get("product"),category:d.get("category"),price:Number(d.get("price")),unit:"item",image:"assets/tamalos-feature.jpg",tag:"Community listing",description:`${d.get("description")||"Fresh local delicacy"} • Seller: ${d.get("seller")}`};
 extraProducts.push(p);localStorage.setItem("wf_seller_products",JSON.stringify(extraProducts));renderProducts();
 document.getElementById("sellerStatus").textContent="Your sample listing has been added to this browser's shop view. This does not publish it online.";
 e.target.reset();showToast("Sample seller listing added");
});
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
