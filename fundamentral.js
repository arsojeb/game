/* ==========================
   CANVAS
========================== */

const canvas =
document.getElementById("game");

const ctx =
canvas.getContext("2d");

canvas.width = 500;
canvas.height = 760;

/* ==========================
   GAME STATE
========================== */

let running = false;

let score = 0;

let level = 1;

let lives = 3;

let misses = 0;

let arrows = [];

let particles = [];

let stars = [];

/* ==========================
   PLAYER
========================== */

const bow = {

    x:80,

    y:canvas.height/2,

    angle:0
};

/* ==========================
   TARGET
========================== */

let target = {

    x:420,

    y:200,

    radius:45,

    speed:2,

    dir:1
};

/* ==========================
   STARS
========================== */

for(let i=0;i<70;i++){

    stars.push({

        x:Math.random()*canvas.width,

        y:Math.random()*canvas.height,

        size:Math.random()*2,

        alpha:Math.random()
    });
}

/* ==========================
   START
========================== */

function startGame(){

    document.getElementById(
        "menu"
    ).style.display = "none";

    running = true;
}

/* ==========================
   RESTART
========================== */

function restartGame(){

    score = 0;

    level = 1;

    lives = 3;

    misses = 0;

    target.speed = 2;

    arrows = [];

    particles = [];

    running = true;

    document.getElementById(
        "gameOver"
    ).style.display = "none";

    updateUI();
}

/* ==========================
   UI
========================== */

function updateUI(){

    document.getElementById(
        "score"
    ).innerText = score;

    document.getElementById(
        "level"
    ).innerText = level;

    document.getElementById(
        "lives"
    ).innerText = lives;
}

/* ==========================
   AIM
========================== */

function setAim(clientX,clientY){

    const rect =
    canvas.getBoundingClientRect();

    const mx =
    clientX - rect.left;

    const my =
    clientY - rect.top;

    bow.angle =
    Math.atan2(

        my - bow.y,

        mx - bow.x
    );
}

canvas.addEventListener(
"mousemove",
e=>{

    if(!running) return;

    setAim(
        e.clientX,
        e.clientY
    );
});

canvas.addEventListener(
"touchmove",
e=>{

    if(!running) return;

    setAim(

        e.touches[0].clientX,

        e.touches[0].clientY
    );
});

/* ==========================
   SHOOT
========================== */

function shoot(){

    if(!running) return;

    arrows.push({

        x:bow.x,

        y:bow.y,

        vx:
        Math.cos(bow.angle)*12,

        vy:
        Math.sin(bow.angle)*12,

        angle:bow.angle
    });
}

canvas.addEventListener(
"click",
shoot
);

canvas.addEventListener(
"touchstart",
shoot
);

/* ==========================
   PARTICLES
========================== */

function createParticles(x,y){

    for(let i=0;i<14;i++){

        particles.push({

            x,
            y,

            vx:(Math.random()-0.5)*6,

            vy:(Math.random()-0.5)*6,

            alpha:1,

            size:3 + Math.random()*4
        });
    }
}

/* ==========================
   UPDATE
========================== */

function update(){

    if(!running) return;

    /* TARGET MOVE */

    target.y +=
    target.speed * target.dir;

    if(
        target.y < 120 ||
        target.y > 640
    ){

        target.dir *= -1;
    }

    /* ARROWS */

    arrows.forEach((a,index)=>{

        a.x += a.vx;

        a.y += a.vy;

        /* gravity */

        a.vy += 0.05;

        /* rotate */

        a.angle =
        Math.atan2(
            a.vy,
            a.vx
        );

        /* HIT */

        const dist =
        Math.hypot(

            a.x - target.x,

            a.y - target.y
        );

        if(dist < target.radius){

            createParticles(
                target.x,
                target.y
            );

            arrows.splice(index,1);

            score += 10;

            if(score % 50 === 0){

                level++;

                target.speed += 0.7;
            }

            updateUI();

            return;
        }

        /* MISS */

        if(

            a.x > canvas.width+100 ||

            a.y > canvas.height+100 ||

            a.y < -100

        ){

            arrows.splice(index,1);

            misses++;

            /* every 3 miss = lose 1 life */

            if(misses >= 3){

                misses = 0;

                lives--;

                updateUI();

                /* GAME OVER */

                if(lives <= 0){

                    running = false;

                    document.getElementById(
                        "gameOver"
                    ).style.display = "flex";

                    document.getElementById(
                        "finalScore"
                    ).innerText =
                    "Score: " + score;
                }
            }
        }
    });

    /* PARTICLES */

    particles.forEach((p,index)=>{

        p.x += p.vx;

        p.y += p.vy;

        p.alpha -= 0.02;

        if(p.alpha <= 0){

            particles.splice(index,1);
        }
    });
}

/* ==========================
   DRAW SKY
========================== */

function drawSky(){

    stars.forEach(s=>{

        ctx.globalAlpha = s.alpha;

        ctx.fillStyle = "white";

        ctx.beginPath();

        ctx.arc(
            s.x,
            s.y,
            s.size,
            0,
            Math.PI*2
        );

        ctx.fill();

        ctx.globalAlpha = 1;
    });
}

/* ==========================
   DRAW GROUND
========================== */

function drawGround(){

    ctx.fillStyle = "#2b8f28";

    ctx.fillRect(

        0,
        canvas.height-100,

        canvas.width,
        100
    );
}

/* ==========================
   DRAW BOW
========================== */

function drawBow(){

    ctx.save();

    ctx.translate(
        bow.x,
        bow.y
    );

    ctx.rotate(bow.angle);

    /* bow */

    ctx.strokeStyle = "#5a2e00";

    ctx.lineWidth = 8;

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        40,
        -1,
        1
    );

    ctx.stroke();

    /* string */

    ctx.strokeStyle = "#fff";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(20,-34);

    ctx.lineTo(-10,0);

    ctx.lineTo(20,34);

    ctx.stroke();

    ctx.restore();
}

/* ==========================
   DRAW TARGET
========================== */

function drawTarget(){

    const colors = [

        "#ff0000",
        "#ffffff",
        "#0000ff",
        "#ffffff",
        "#ff0000"
    ];

    for(let i=0;i<5;i++){

        ctx.beginPath();

        ctx.arc(

            target.x,
            target.y,

            target.radius - i*9,

            0,
            Math.PI*2
        );

        ctx.fillStyle = colors[i];

        ctx.fill();
    }
}

/* ==========================
   DRAW ARROWS
========================== */

function drawArrows(){

    arrows.forEach(a=>{

        ctx.save();

        ctx.translate(
            a.x,
            a.y
        );

        ctx.rotate(a.angle);

        /* shaft */

        ctx.fillStyle = "#8b5a2b";

        ctx.fillRect(
            -25,
            -2,
            50,
            4
        );

        /* head */

        ctx.beginPath();

        ctx.moveTo(28,0);

        ctx.lineTo(18,-6);

        ctx.lineTo(18,6);

        ctx.closePath();

        ctx.fillStyle = "#c0c0c0";

        ctx.fill();

        /* feather */

        ctx.fillStyle = "#ff0000";

        ctx.fillRect(
            -28,
            -5,
            8,
            3
        );

        ctx.fillRect(
            -28,
            2,
            8,
            3
        );

        ctx.restore();
    });
}

/* ==========================
   DRAW PARTICLES
========================== */

function drawParticles(){

    particles.forEach(p=>{

        ctx.globalAlpha = p.alpha;

        ctx.fillStyle = "#ffe066";

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI*2
        );

        ctx.fill();

        ctx.globalAlpha = 1;
    });
}

/* ==========================
   DRAW
========================== */

function draw(){

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawSky();

    drawGround();

    drawTarget();

    drawBow();

    drawArrows();

    drawParticles();
}

/* ==========================
   LOOP
========================== */

function animate(){

    requestAnimationFrame(animate);

    update();

    draw();
}

updateUI();

animate();