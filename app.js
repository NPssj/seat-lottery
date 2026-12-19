/* =========================
   設定値・共通変数
========================= */

let memberList = [];
let selectedName = "";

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
========================= */

async function loginEvent() {

    const password =
        document.getElementById(
            "eventPassword"
        ).value;

    const errorText =
        document.getElementById(
            "loginError"
        );

errorText.textContent = "";

if (!password) {
    errorText.textContent = "パスワードを入力してね";
    return;
}

/* 入場ボタンを押した直後に表示 */
errorText.textContent = "開運の扉を開いています…";

/* 画面に描画する時間を確保 */
await new Promise(resolve => setTimeout(resolve, 50));


	
    try {

        const response = await fetch("https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec",
            {
                method: "POST",

                body: JSON.stringify({
                    action: "members",
                    password: password
                })
            }
        );

        const data = await response.json();

        if (data.error) {

            errorText.textContent =
                data.error;

            return;
        }

        if (!Array.isArray(data)) {

            errorText.textContent =
                "データ取得に失敗しました";

            return;
        }

        memberList = data;

        eventPassword = password;

        document.getElementById(
            "loginScreen"
        ).style.display = "none";

    } catch (error) {

        console.error(error);

        errorText.textContent =
            "通信エラーが発生しました";

    }

}



/*検索機能*/
function filterMembers(){

    const keyword =
        document.getElementById(
            "searchBox"
        ).value;

    const container =
        document.getElementById(
            "memberList"
        );

    container.innerHTML = "";

    if(keyword.length === 0){
        return;
    }

    memberList
        .filter(name =>
            name.includes(keyword)
        )
        .forEach(name => {

            const btn =
                document.createElement(
                    "button"
                );

            btn.className =
                "member-btn";

            btn.textContent =
                name;

            btn.onclick = () => {

                selectedName = name;

                document.getElementById(
                    "selectCard"
                ).style.display =
                "none";

                document.getElementById(
                    "confirmCard"
                ).style.display =
                "flex";

                const confirmName =
   				 	document.getElementById("confirmName");

				const suffix = document.createElement("span");
					suffix.className = "name-suffix";
					suffix.textContent = "さん";

					confirmName.replaceChildren(
    				document.createTextNode(name),
    					suffix
				);
                
		document.getElementById(
    			"titleLogo"
		).style.display =
			"none";

		document.getElementById(
    			"brushLine"
   		 ).style.display =
    			"none";

                document.getElementById(
    			"subTitle"
		).style.display =
		"none";
         
               
            };

            container.appendChild(btn);

        });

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

    const maxSeat = Math.max(1, memberList.length);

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
    ).style.display =
    "block";

}

