const PRODUCTS = [
  {id:1, name:"Catan",category:"Juegos de Mesa", price:29990, img:"Catan.png", onSale:true, description:"Un clasico juego de estrategia donde los jugadores compiten por colonizar y expandirse en la isla de Catan. Ideal para 3-4 jugadores y perfecto para noches de juego en familia o con amigos.",  discount:0.20},
  {id:2, name:"Carcassonne",category:"Juegos de Mesa", price:24990, img:"Carcassonne.png",description:"Un juego de colocación de fichas donde los jugadores construyen el paisaje alrededor de la fortaleza medieval de Carcassonne. Ideal para 2-5 jugadores y fácil de aprender.", onSale:false},
  {id:3, name:"Controlador Inalambrico Xbox Series X",category:"Accesorios", price:59990, img:"ControladorInalambrico.png", onSale:true,description:"Ofrece una experiencia de juego cómoda con botones mapeables y una respuesta táctil mejorada. Compatible con consolas Xbox y PC.",  discount:0.15},
  {id:4, name:"Auriculares Gamer HyperX Cloud II",category:"Accesorios", price:79990, img:"AuricularesGamer.png", onSale:false,description:"Proporcionan un sonido envolvente de calidad con un micrófono desmontable y almohadillas de espuma viscoelástica para mayor comodidad durante largas sesiones de juego.",},
  {id:5, name:"PlayStation 5",category:"Consolas", price:549990, img:"Play5.png", onSale:true,description:"La consola de última generación de Sony, que ofrece gráficos impresionantes y tiempos de carga ultrarrápidos para una experiencia de juego inmersiva.",  discount:0.10},
  {id:6, name:"Pc Gamer ASUS ROG Strix",category:"Computadores Gamers", price:1299990, img:"PcGamerASUS.png", onSale:false,description:"Un potente equipo diseñado para los gamers más exigentes, equipado con los últimos componentes para ofrecer un rendimiento excepcional en cualquier juego.",},

  {id:7, name:"Silla Gamer Secretlab Titan",category:"Silla Gamers", price:349990, img:"SillaGamer.png",description:"Diseñada para el máximo confort, esta silla ofrece un soporte ergonómico y personalización ajustable para sesiones de juego prolongadas.", onSale:true, discount:0.25},
  {id:8, name:"Mouse Gamer Logitech G502 HERO",category:"Mouse", price:49990, img:"MauseGamer.png",description:"Con sensor de alta precisión y botones personalizables, este mouse es ideal para gamers que buscan un control preciso y personalización.", onSale:false},
  {id:9, name:"Mousepad Razer Goliathus Extended Chroma",category:"Mousepad", price:29990, img:"Mausepad.png",description:"Ofrece un área de juego amplia con iluminación RGB personalizable, asegurando una superficie suave y uniforme para el movimiento del mouse.", onSale:true, discount:0.20},
  {id:10, name:"Polera Gamer Personalizada 'Level-Up'",category:"Poleras Personalizadas", price:14990, img:"PoleraGamer.png", onSale:false,description:"Una camiseta cómoda y estilizada, con la posibilidad de personalizarla con tu gamer tag o diseño favorito.",}
];

const LS_CART = "lug_cart";
const LS_USERS = "lug_users";
const LS_LOGGED = "lug_loggedUser";

const $ = (s, r=document)=> r.querySelector(s);
const $$ = (s, r=document)=> Array.from(r.querySelectorAll(s));
const formatCLP = n => n.toLocaleString('es-CL', {style:'currency', currency:'CLP'});

function getCart(){ try{ return JSON.parse(localStorage.getItem(LS_CART))||[] }catch{ return [] } }
function saveCart(c){ localStorage.setItem(LS_CART, JSON.stringify(c)); updateCartUI(); }

function addToCart(id){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(item){ item.qty+=1; } else { cart.push({id, qty:1}); }
  saveCart(cart);
}
function removeFromCart(id){
  let cart = getCart().filter(i=>i.id!==id);
  saveCart(cart);
}
function cartTotal(){
  return getCart().reduce((sum, it)=>{
    const p = PRODUCTS.find(pp=>pp.id===it.id);
    return sum + (p?p.price*it.qty:0);
  },0);
}

function updateCartUI(){
  const cont = $(".cart-items");
  const total = $(".cart-total-amount");
  const badge = $(".cart-count");
  if(!cont || !total || !badge) return;
  cont.innerHTML = "";
  const cart = getCart();
  badge.textContent = cart.reduce((s,i)=>s+i.qty,0);
  cart.forEach(item=>{
    const p = PRODUCTS.find(pp=>pp.id===item.id);
    if(!p) return;
    const row = document.createElement("div");
    row.className="cart-item";
    row.innerHTML = `
      <span class="cart-item-name">${p.name} <span class="small">x${item.qty}</span></span>
      <span class="small">${formatCLP(getDisplayPrice(p)*item.qty)}</span>
      <button class="btn" style="padding:6px 10px" aria-label="Quitar">–</button>
    `;
    row.querySelector("button").addEventListener("click", ()=> removeFromCart(item.id));
    cont.appendChild(row);
  });
  total.textContent = formatCLP(cart.reduce((sum, it)=>{
    const p = PRODUCTS.find(pp=>pp.id===it.id);
    return sum + (p? getDisplayPrice(p)*it.qty : 0);
  },0));
}

function getSalePrice(p){
  const d = p.discount || 0.20;
  return Math.round(p.price * (1 - d));
}
function getDisplayPrice(p){
  return p.onSale ? getSalePrice(p) : p.price;
}

function renderProducts(rootSel, categoryFilter = "") {
  const root = $(rootSel);
  if (!root) return;

  const filteredProducts = categoryFilter
    ? PRODUCTS.filter(p => p.category === categoryFilter) 
    : PRODUCTS; 

  root.innerHTML = filteredProducts.map(p => {
    const priceHTML = p.onSale
      ? `<span class="card-price"><s>${formatCLP(p.price)}</s> ${formatCLP(p.price * (1 - p.discount))}</span>`
      : `<span class="card-price">${formatCLP(p.price)}</span>`;
    const badge = p.onSale ? `<span class="badge" title="Oferta">- ${Math.round((p.discount || 0.20) * 100)}%</span>` : "";

    return `
      <article class="card">
        <img src="${p.img}" alt="${p.name}">
        <div class="card-body">
          <h3 class="card-title">${p.name} ${badge}</h3>
          <div class="card-actions">
            ${priceHTML}
            <button class="btn" data-id="${p.id}">Añadir</button>
          </div>
          <p class="card-description">${p.description}</p> <!-- Descripción -->
        </div>
      </article>
    `;
  }).join("");

  $$(".card .btn", root).forEach(btn => {
    btn.addEventListener("click", e => addToCart(Number(e.currentTarget.dataset.id)));
  });
}



function getUsers(){ try{ return JSON.parse(localStorage.getItem(LS_USERS))||[] }catch{ return [] } }
function saveUsers(u){ localStorage.setItem(LS_USERS, JSON.stringify(u)); }
function setLogged(user){ user? localStorage.setItem(LS_LOGGED, JSON.stringify(user)) : localStorage.removeItem(LS_LOGGED); }
function getLogged(){ try{ return JSON.parse(localStorage.getItem(LS_LOGGED)) }catch{ return null } }

function emailDomainOK(email) {
  return /^(?!.*\.\.)[A-Za-z0-9._%+-]+@((duoc.cl)|(profesor.duoc.cl)|(gmail.com))$/i.test(email.trim());
}

function validarRUN(run){
  const clean = run.trim().toUpperCase();
  if(!/^[0-9]{7,8}[0-9K]$/.test(clean)) return false;
  const body = clean.slice(0,-1), dv = clean.slice(-1);
  let sum=0, mul=2;
  for(let i=body.length-1;i>=0;i--){ sum += Number(body[i])*mul; mul = (mul===7?2:mul+1); }
  const res = 11 - (sum % 11);
  const expected = (res===11)?'0':(res===10?'K':String(res));
  return dv===expected;
}

function bindRegistroForm(){
  const form = $("#form-registro");
  if(!form) return;
  const err = {
    run: $("#err-run"), nombre: $("#err-nombre"), apellidos: $("#err-apellidos"),
    correo: $("#err-correo"), password: $("#err-password"), edad: $("#err-edad")
  };
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    Object.values(err).forEach(e=> e.style.display="none");
    const run = form.run.value.trim();
    const nombre = form.nombre.value.trim();
    const apellidos = form.apellidos.value.trim();
    const correo = form.correo.value.trim();
    const password = form.password.value.trim();
    const edad = Number(form.edad.value);

    let ok = true;
    if(!run || !validarRUN(run)){ err.run.textContent="RUN inválido. Ej: 19011022K"; err.run.style.display="block"; ok=false; }
    if(!nombre || nombre.length>50){ err.nombre.textContent="Nombre requerido (máx 50)"; err.nombre.style.display="block"; ok=false; }
    if(!apellidos || apellidos.length>100){ err.apellidos.textContent="Apellidos requeridos (máx 100)"; err.apellidos.style.display="block"; ok=false; }
    if(!correo || correo.length>100 || !emailDomainOK(correo)){ err.correo.textContent="Correo permitido: @duoc.cl, @profesor.duoc.cl, @gmail.com (máx 100)"; err.correo.style.display="block"; ok=false; }
    if(!password || password.length<4 || password.length>10){ err.password.textContent="Contraseña de 4 a 10 caracteres"; err.password.style.display="block"; ok=false; }
    if(isNaN(edad) || edad<18){ err.edad.textContent="Debes ser mayor de 18 años"; err.edad.style.display="block"; ok=false; }

    if(!ok) return;

    const descuento = /@duoc\\.cl$/i.test(correo) ? 0.20 : 0;

    const users = getUsers();
    if(users.some(u=>u.correo.toLowerCase()===correo.toLowerCase())){
      err.correo.textContent="Este correo ya está registrado"; err.correo.style.display="block"; return;
    }
    const nuevo = { run, nombre, apellidos, correo, password, rol:"Cliente", descuento };
    users.push(nuevo); saveUsers(users); setLogged({ nombre, correo, rol:"Cliente", descuento });
    alert("Registro exitoso. ¡Bienvenido/a!");
    window.location.href = "index.html";
  });
}

function bindLoginForm(){
  const form = $("#form-login");
  if(!form) return;
  const errEmail = $("#err-login-email");
  const errPass = $("#err-login-pass");
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    errEmail.style.display="none"; errPass.style.display="none";
    const correo = form.correo.value.trim();
    const password = form.password.value.trim();
    let ok = true;

    if(!correo || correo.length>100 || !emailDomainOK(correo)){
      errEmail.textContent="Correo permitido: @duoc.cl, @profesor.duoc.cl, @gmail.com"; errEmail.style.display="block"; ok=false;
    }
    if(!password || password.length<4 || password.length>10){
      errPass.textContent="Contraseña de 4 a 10 caracteres"; errPass.style.display="block"; ok=false;
    }
    if(!ok) return;
    const u = getUsers().find(u=>u.correo.toLowerCase()===correo.toLowerCase() && u.password===password);

    if(!u){ errPass.textContent="Credenciales inválidas"; errPass.style.display="block"; return; }
    setLogged({ nombre:u.nombre, correo:u.correo, rol:u.rol, descuento:u.descuento||0 });
    alert("Ingreso exitoso");
    window.location.href = "index.html";
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  updateCartUI();
  if($("#destacados")) renderProducts("#destacados");
  if($("#listado-productos")) renderProducts("#listado-productos");
  bindRegistroForm();
  bindLoginForm();
  const btnClear = $("#btn-clear-cart");
  if(btnClear){ btnClear.addEventListener("click", ()=> saveCart([])); }
});
