/* =========================
   設定値・共通変数
========================= */

/* 検索結果だけを保持 */
let memberList = [];

let selectedName = "";

/* 全参加者数 */
let memberCount = 0;

/* 検索通信の管理 */
let searchTimer = null;
let searchRequestId = 0;

/* 認証済みパスワード */
let eventPassword = "";

/* GASのURL */
const GAS_URL = "https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec";


/* =========================
   起動時
========================= */

window.onload = () => {

    document.getElementById(
        "loginScreen"
    ).style.display = "flex";

};

/* =========================
   共通パスワード認証
   ・名簿は取得しない
   ・参加者数だけ取得
   ・連打防止
========================= */

let isLoggingIn = false;

async function loginEvent() {

    if (isLoggingIn) return;

    const passwordInput =
        document.getElementById("eventPassword");

    const errorText =
        document.getElementById("loginError");

    const loginButton =
        document.querySelector("#loginScreen button");

    const password = passwordInput.value;

    errorText.textContent = "";

    if (!password) {
        errorText.textContent =
            "パスワードを入力してね";
        return;
    }

    isLoggingIn = true;
    loginButton.disabled = true;

    errorText.textContent =
        "開運の扉を開いています…";

    await new Promise(resolve => setTimeout(resolve, 50));

    try {

        const response = await fetch(GAS_URL, {
            method: "POST",
            body: JSON.stringify({
                action: "login",
                password: password
            })
        });

        if (!response.ok) {
            throw new Error("通信に失敗しました");
        }

        const data = await response.json();

        if (data.error) {
            errorText.textContent = data.error;
            return;
        }

        if (
            data.success !== true ||
            !Number.isInteger(data.memberCount) ||
            data.memberCount <= 0
        ) {
            errorText.textContent =
                "参加者データを取得できませんでした";
            return;
        }

        /* 認証成功 */
        eventPassword = password;
        memberCount = data.memberCount;

        document.getElementById("loginScreen")
            .style.display = "none";

    } catch (error) {

        console.error(error);

        errorText.textContent =
            "通信エラーが発生しました";

    } finally {

        isLoggingIn = false;
        loginButton.disabled = false;

    }
}
/* =========================
   GAS側で名前検索

   ・2文字以上で検索
   ・300ms待機
   ・最大10件表示
   ・古い検索結果を無視
========================= */

function filterMembers() {

    const keyword =
        document.getElementById("searchBox").value.trim();

    const container =
        document.getElementById("memberList");

    clearTimeout(searchTimer);

    const requestId = ++searchRequestId;

    container.replaceChildren();

    if (keyword.length < 2) {
        return;
    }

    container.textContent = "検索しています…";

    searchTimer = setTimeout(async () => {

        try {

            const response = await fetch(GAS_URL, {
                method: "POST",
                body: JSON.stringify({
                    action: "search",
                    password: eventPassword,
                    keyword: keyword
                })
            });

            if (!response.ok) {
                throw new Error("検索通信に失敗しました");
            }

            const data = await response.json();

            /* 古い検索結果なら無視 */
            if (requestId !== searchRequestId) return;

            if (data.error) {
                container.textContent = data.error;
                return;
            }

            if (!Array.isArray(data)) {
                throw new Error("検索結果が不正です");
            }

            container.replaceChildren();

            if (data.length === 0) {
                container.textContent =
                    "該当するお名前がありません";
                return;
            }

            data.forEach(name => {

                const btn = document.createElement("button");

                btn.className = "member-btn";
                btn.textContent = name;

                btn.onclick = () => {

                    selectedName = name;

                    document.getElementById("selectCard")
                        .style.display = "none";

                    document.getElementById("confirmCard")
                        .style.display = "flex";

                    const confirmName =
                        document.getElementById("confirmName");

                    const suffix =
                        document.createElement("span");

                    suffix.className = "name-suffix";
                    suffix.textContent = "さん";

                    confirmName.replaceChildren(
                        document.createTextNode(name),
                        suffix
                    );

                    document.getElementById("titleLogo")
                        .style.display = "none";

                    document.getElementById("brushLine")
                        .style.display = "none";

                    document.getElementById("subTitle")
                        .style.display = "none";
                };

                container.appendChild(btn);

            });

        } catch (error) {

            console.error(error);

            if (requestId === searchRequestId) {
                container.textContent =
                    "検索に失敗しました。もう一度入力してね";
            }
        }

    }, 300);
}

/* =========================
   抽選処理

   ・連打防止
   ・通信エラー対策
   ・ルーレット演出
   ・事前指定番号・色に対応
   ・抽選済みでも通常演出
========================= */

/* 抽選中かどうか */
let isDrawing = false;

async function drawSeat() {

    /* 二重クリック防止 */
    if (isDrawing) {
        return;
    }

    if (!selectedName || !eventPassword) {
        alert("名前を選び直してね");
        return;
    }

   isDrawing = true;

/* 抽選開始で金粉を停止 */
stopGoldAnimation();

const name = selectedName;

    const confirmCard =
        document.getElementById("confirmCard");

    const resultCard =
        document.getElementById("resultCard");

    const seatResult =
        document.getElementById("seatResult");

    const animation =
        document.getElementById("animation");

    const seatNumber =
        document.getElementById("seatNumber");

    /* 結果画面へ切り替え */
    confirmCard.style.display = "none";
    resultCard.style.display = "block";
    seatResult.style.display = "none";

    animation.style.display = "block";
    animation.textContent = "？";

    /* 名前表示 */
    const userName =
        document.getElementById("userName");

    const suffix =
        document.createElement("span");

    suffix.className = "name-suffix";
    suffix.textContent = "さん";

    userName.replaceChildren(
        document.createTextNode(name),
        suffix
    );

    /* ルーレット開始 */
    let count = 0;
    let result = null;
    let stopped = false;

    const maxSeat = Math.max(1, memberCount);

    const timer = setInterval(() => {

        if (stopped) {
            clearInterval(timer);
            return;
        }

        animation.textContent =
            Math.floor(Math.random() * maxSeat) + 1;

        count++;

        /* 40回以上回転して結果が届いたら確定 */
        if (count > 40 && result) {

            stopped = true;
            clearInterval(timer);

            animation.style.display = "none";

            seatNumber.textContent = result.seat;

            const colorMap = {
                "赤": "#e53935",
                "青": "#1e88e5",
                "緑": "#43a047",
                "黄": "#fdd835",
                "紫": "#8e24aa"
            };

            seatNumber.style.color =
                colorMap[result.color] || "#ffd700";

            seatResult.style.display = "block";

            isDrawing = false;
        }

    }, 80);

    /* GASへ抽選リクエスト */
    try {

        const response = await fetch(
            "https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec",
            {
                method: "POST",
                body: JSON.stringify({
                    action: "draw",
                    password: eventPassword,
                    name: name
                })
            }
        );

        if (!response.ok) {
            throw new Error("通信に失敗しました");
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        if (
            !Number.isInteger(Number(data.seat)) ||
            !data.color
        ) {
            throw new Error("抽選結果が不正です");
        }

        result = data;

    } catch (error) {

        console.error(error);

        stopped = true;
        clearInterval(timer);

        animation.style.display = "none";

        alert(
            error.message ||
            "通信エラーが発生しました"
        );

        resultCard.style.display = "none";
		confirmCard.style.display = "flex";

		/* エラー時は金粉を再開 */
		startGoldAnimation();

		isDrawing = false;
    }

}


/* =========================
   確認画面を閉じる
========================= */
function closeConfirm(){

    document.getElementById(
        "selectCard"
    ).style.display =
    "block";

    document.getElementById(
        "confirmCard"
    ).style.display =
    "none";

    document.getElementById(
    "titleLogo"
    ).style.display =
    "block";

    document.getElementById(
    "brushLine"
    ).style.display =
    "block";

    document.getElementById(
    "subTitle"
     ).style.display =
    "block";
}


/* =========================
   次の参加者へ
========================= */
function nextPerson(){

    selectedName = "";

    document.getElementById(
        "resultCard"
    ).style.display = "none";

    document.getElementById(
        "selectCard"
    ).style.display = "block";

    document.getElementById(
        "animation"
    ).style.display = "block";

   /* 検索欄を空にする */
    document.getElementById(
        "searchBox"
    ).value = "";

   /* 検索候補を消す */
    document.getElementById(
        "memberList"
    ).innerHTML = "";

    document.getElementById(
    "titleLogo"
    ).style.display =
    "block";

   document.getElementById(
    "brushLine"
    ).style.display =
    "block";

    document.getElementById(
    "subTitle"
	).style.display = "block";

	/* 検索画面に戻ったら金粉再開 */
	startGoldAnimation();

}

/* =====================================
   金粉Canvasアニメーション

   ・ログイン画面から開始
   ・名前検索・確認画面でも表示
   ・抽選開始時に停止
   ・戻ると再開
===================================== */

const goldCanvas =
    document.getElementById("goldCanvas");

const goldCtx =
    goldCanvas.getContext("2d");

let goldParticles = [];
let goldAnimationId = null;
let goldRunning = false;


/* 画面サイズに合わせる */
function resizeGoldCanvas() {

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    const width = window.innerWidth;
    const height = window.innerHeight;

    goldCanvas.width = Math.round(width * dpr);
    goldCanvas.height = Math.round(height * dpr);

    goldCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width <= 768 ? 35 : 70;

    goldParticles = Array.from(
        { length: count },
        () => createGoldParticle(width, height, true)
    );
}


/* 金粉を1粒作る */
function createGoldParticle(width, height, randomY = false) {

    return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        size: Math.random() * 2.5 + 1,
        speed: Math.random() * 0.6 + 0.25,
        drift: Math.random() * 0.8 - 0.4,
        alpha: Math.random() * 0.5 + 0.35,
        phase: Math.random() * Math.PI * 2
    };
}


/* 金粉を描画する */
function drawGoldParticles() {

    if (!goldRunning) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    goldCtx.clearRect(0, 0, width, height);

    goldParticles.forEach((p, index) => {

        p.y += p.speed;
        p.x += p.drift;

        p.phase += 0.025;

        const glow =
            p.alpha * (0.75 + Math.sin(p.phase) * 0.25);

        goldCtx.beginPath();

        goldCtx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        goldCtx.fillStyle =
            `rgba(255, 215, 90, ${glow})`;

        goldCtx.shadowColor = "#ffd700";
        goldCtx.shadowBlur = 8;

        goldCtx.fill();

        goldCtx.shadowBlur = 0;

        if (
            p.y > height + 10 ||
            p.x < -10 ||
            p.x > width + 10
        ) {
            goldParticles[index] =
                createGoldParticle(width, height);
        }

    });

    goldAnimationId =
        requestAnimationFrame(drawGoldParticles);
}


/* 金粉を開始 */
function startGoldAnimation() {

    if (goldRunning) return;

    goldRunning = true;

    goldCanvas.style.display = "block";

    resizeGoldCanvas();

    drawGoldParticles();
}


/* 金粉を停止 */
function stopGoldAnimation() {

    goldRunning = false;

    if (goldAnimationId !== null) {
        cancelAnimationFrame(goldAnimationId);
        goldAnimationId = null;
    }

    goldCtx.clearRect(
        0,
        0,
        goldCanvas.width,
        goldCanvas.height
    );

    goldCanvas.style.display = "none";
}


/* 画面サイズ変更時 */
window.addEventListener("resize", () => {

    if (goldRunning) {
        resizeGoldCanvas();
    }

});


/* ページ起動時に開始 */
startGoldAnimation();

