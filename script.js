// QCM Rapporteur animé avec graduations dans les 2 sens et correction fonctionnelle
// VERSION CORRIGÉE :
// - La ligne de l'angle arrive exactement sur les graduations
// - Types d'angles cohérents (sans « Rentrant » pour des angles ≤ 180°)

let time = 600;           // 10 minutes
let timer = null;
let finished = false;
let questions = [];       // chaque élément: {angle, type}

// angles aléatoires (multiples de 5°) entre 5° et 175°
function randomAngle(){
  return 5 * Math.floor(Math.random() * 35 + 1);
}

// garantir que les 5 angles sont différents
function getUniqueAngles(n){
  const set = new Set();
  while(set.size < n){
    set.add(randomAngle());
  }
  return Array.from(set);
}

// type d'angle (sans angle « rentrant », car ici 0°–180° uniquement)
function angleType(a){
  if(a < 90) return "Aigu";
  if(a === 90) return "Droit";
  if(a < 180) return "Obtus";
  return "Plat"; // 180° exact
}

// dessiner rapporteur avec graduations dans les 2 sens
// orientation :
//  - 0° à droite (sur la base horizontale)
//  - 90° en haut
//  - 180° à gauche
function drawProtractor(ctx){
  const cx = 210;
  const cy = 240;
  const r  = 180;

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#455a64";
  ctx.beginPath();
  // demi-cercle supérieur
  ctx.arc(cx, cy, r, Math.PI, 2*Math.PI);
  ctx.stroke();

  for(let a=0; a<=180; a++){
    const rad = a * Math.PI / 180;

    // point extérieur et intérieur de chaque graduation
    const xOuter  = cx + r * Math.cos(rad);
    const yOuter  = cy - r * Math.sin(rad);

    const len = (a % 10 === 0) ? 16 : 6;
    const xInner  = cx + (r - len) * Math.cos(rad);
    const yInner  = cy - (r - len) * Math.sin(rad);

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xOuter, yOuter);
    ctx.lineTo(xInner, yInner);
    ctx.stroke();

    // graduations chiffrées tous les 10°
    if(a % 10 === 0){
      ctx.font = "11px Arial";
      ctx.fillStyle = "#000";

      // Échelle principale (0 → 180 en allant de droite à gauche)
      const labelRadiusOuter = r - 28;
      const lx1 = cx + labelRadiusOuter * Math.cos(rad);
      const ly1 = cy - labelRadiusOuter * Math.sin(rad);
      ctx.fillText(a.toString(), lx1 - 6, ly1 - 4);

      // Échelle inversée (180 → 0 en allant de droite à gauche)
      const labelRadiusInner = r - 48;
      const lx2 = cx + labelRadiusInner * Math.cos(rad);
      const ly2 = cy - labelRadiusInner * Math.sin(rad);
      const reverse = 180 - a;
      ctx.fillText(reverse.toString(), lx2 - 6, ly2 - 4);
    }
  }

  // Base 0° (à droite)
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#0d47a1";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();

  // Autre diamètre (à gauche) – repère visuel
  ctx.strokeStyle = "#004d40";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - r, cy);
  ctx.stroke();
}

// animation de l'angle : la ligne suit exactement les graduations
function animateAngle(canvas, angle){
  const ctx = canvas.getContext("2d");
  const cx = 210;
  const cy = 240;
  const r  = 160;
  let current = 0;

  function frame(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawProtractor(ctx);

    // Base 0°
    ctx.lineWidth = 4;
    ctx.strokeStyle = "red";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r, cy);
    ctx.stroke();

    // Côté mobile de l'angle – aligné sur les graduations
    const rad = current * Math.PI / 180;
    const x2 = cx + r * Math.cos(rad);
    const y2 = cy - r * Math.sin(rad);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if(current < angle){
      current += 2;
      requestAnimationFrame(frame);
    }
  }

  frame();
}

// générer le QCM
function generate(){
  finished = false;
  document.getElementById("result").innerHTML = "";
  document.getElementById("result").className = "";
  const quiz = document.getElementById("quiz");
  quiz.innerHTML = "";

  const angles = getUniqueAngles(5);
  questions = angles.map(a => ({ angle: a, type: angleType(a) }));

  for(let i=0; i<questions.length; i++){
    const q = questions[i];
    const div = document.createElement("div");
    div.className = "question";

    div.innerHTML = `
      <p>${i+1}. Observe le rapporteur animé :</p>
      <div class="wrap">
        <canvas id="cv${i}" width="420" height="260"></canvas>
      </div>
      <p>1️⃣ Quelle est la mesure de l’angle ?</p>
      <input id="q${i}" type="number" placeholder="Mesure en degrés">
      <p>2️⃣ Quel est le type de l’angle ?</p>
      <select id="t${i}">
        <option value="Aigu">Aigu</option>
        <option value="Droit">Droit</option>
        <option value="Obtus">Obtus</option>
        <option value="Plat">Plat</option>
      </select>
    `;

    quiz.appendChild(div);

    const canvas = document.getElementById("cv" + i);
    animateAngle(canvas, q.angle);
  }
}

// timer
function tick(){
  const m = Math.floor(time / 60);
  const s = time % 60;
  document.getElementById("time").textContent =
    `${m}:${s.toString().padStart(2,"0")}`;

  if(time > 0){
    time--;
  }else{
    finish(true);
  }
}

function start(){
  if(timer) clearInterval(timer);
  time = 600;
  tick();
  timer = setInterval(tick, 1000);
}

// correction QCM fonctionnelle
function finish(auto = false){
  if(finished) return;
  finished = true;
  if(timer) clearInterval(timer);

  let score = 0;
  let corrections = [];

  for(let i=0; i<questions.length; i++){
    const q = questions[i];
    const val = parseInt(document.getElementById("q"+i).value);
    const typeGiven = document.getElementById("t"+i).value;
    const typeTrue = q.type;

    let okAngle = false;
    let okType  = false;

    // tolérance de ±3°
    if(!isNaN(val) && Math.abs(val - q.angle) <= 3){
      score++;
      okAngle = true;
    }
    if(typeGiven === typeTrue){
      score++;
      okType = true;
    }

    corrections.push({
      index: i+1,
      angleTrue: q.angle,
      angleGiven: isNaN(val) ? "—" : val,
      okAngle,
      typeTrue,
      typeGiven,
      okType
    });
  }

  const resultDiv = document.getElementById("result");
  let classe = "";
  if(score >= 8) classe = "result-good";
  else if(score >= 5) classe = "result-medium";
  else classe = "result-bad";
  resultDiv.className = classe;

  let msg = `Score total : ${score}/10`;
  if(auto){
    msg = "⏱ Temps écoulé !<br>" + msg;
  }

  let corrHTML = "<div class='correction'><strong>Correction :</strong><ul>";
  for(const c of corrections){
    corrHTML += `
      <li>
        Q${c.index} – angle réel = ${c.angleTrue}°, type = ${c.typeTrue}.<br>
        ➤ Ta réponse : angle = ${c.angleGiven}° (${c.okAngle ? "✅" : "❌"}),
        type = ${c.typeGiven} (${c.okType ? "✅" : "❌"}).
      </li>
    `;
  }
  corrHTML += "</ul></div>";

  msg += "<br>" + corrHTML;
  msg += `<br><button onclick="resetQCM()">🔁 Recommencer avec de nouveaux angles</button>`;

  resultDiv.innerHTML = msg;
}

function resetQCM(){
  generate();
  start();
}

// listeners
document.getElementById("submit").addEventListener("click", ()=>finish(false));
document.getElementById("reset").addEventListener("click", resetQCM);

// démarrage initial
generate();
start();
