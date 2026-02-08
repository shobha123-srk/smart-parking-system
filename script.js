const FLOORS=3,SLOTS=25;
let filterMode="all";
let role=localStorage.getItem("role");
if(!role)location.href="login.html";

const slotsDiv=document.getElementById("slots");
const slotSelect=document.getElementById("slotSelect");
const floorSelect=document.getElementById("floorSelect");
const searchCar=document.getElementById("searchCar");
const adminPanel=document.getElementById("adminPanel");
const revenueEl=document.getElementById("revenue");
const receiptModal=document.getElementById("receiptModal");
const receiptData=document.getElementById("receiptData");

let parking=JSON.parse(localStorage.getItem("parking"))||
 Array(FLOORS).fill().map(()=>Array(SLOTS).fill(null));
let history=JSON.parse(localStorage.getItem("history"))||[];

if(role!=="admin")adminPanel.style.display="none";

for(let f=0;f<FLOORS;f++)floorSelect.innerHTML+=`<option value="${f}">Floor ${f+1}</option>`;
for(let i=0;i<SLOTS;i++)slotSelect.innerHTML+=`<option value="${i}">Slot ${i+1}</option>`;

let currentFloor=0;
floorSelect.onchange=()=>{currentFloor=floorSelect.value;render()};
searchCar.oninput=render;

function rate(){
 const h=new Date().getHours(),d=new Date().getDay();
 if(d==0||d==6)return 25;
 if((h>=8&&h<=11)||(h>=17&&h<=21))return 30;
 return 20;
}

function render(){
 slotsDiv.innerHTML="";
 parking[currentFloor].forEach((d,i)=>{
  if(filterMode==="filled" && !d)return;
  if(filterMode==="empty" && d)return;
  if(searchCar.value && (!d||!d.car.includes(searchCar.value)))return;

  const s=document.createElement("div");
  s.className="slot"+(d?" full":"");
  s.onclick=()=>slotSelect.value=i;
  s.innerHTML=d?`S${i+1}<br>${d.car}`:`S${i+1}`;
  slotsDiv.appendChild(s);
 });
 localStorage.setItem("parking",JSON.stringify(parking));
 revenueEl.textContent=history.reduce((a,b)=>a+b.fee,0);
}

function parkCar(){
 if(!carNumber.value)return alert("Enter car number");
 parking[currentFloor][slotSelect.value]={car:carNumber.value,time:Date.now()};
 render();
}

function exitCar(){
 const d=parking[currentFloor][slotSelect.value];
 if(!d)return alert("Slot empty");
 const hrs=Math.ceil((Date.now()-d.time)/3600000);
 const r=rate(),fee=hrs*r;

 history.push({car:d.car,fee});
 receiptData.innerHTML=`Car: ${d.car}<br>Hours: ${hrs}<br>Rate: ₹${r}/hr<br><b>Total: ₹${fee}</b>`;
 parking[currentFloor][slotSelect.value]=null;
 receiptModal.classList.add("show");
 localStorage.setItem("history",JSON.stringify(history));
 render();
}

function fillAllSlots(){
 parking[currentFloor]=parking[currentFloor].map((s,i)=>s||{car:"DEMO"+(i+1),time:Date.now()});
 render();
}
function showAllSlots(){filterMode="all";render()}
function showOnlyFilled(){filterMode="filled";render()}
function showOnlyEmpty(){filterMode="empty";render()}
function closeReceipt(){receiptModal.classList.remove("show")}
function logout(){localStorage.clear();location.href="login.html"}

function downloadCSV(){
 let csv="Car,Fee\n";
 history.forEach(h=>csv+=`${h.car},${h.fee}\n`);
 const a=document.createElement("a");
 a.href="data:text/csv,"+encodeURIComponent(csv);
 a.download="parking_history.csv";
 a.click();
}

render();
