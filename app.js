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

/* 抽選 */

async function drawSeat(){

    const name = selectedName;


    document.getElementById(
    "confirmCard"
).style.display = "none";

　　/* 結果画面表示 */
    document.getElementById(
        "resultCard"
    ).style.display = "block";

    document.getElementById(
        "seatResult"
    ).style.display = "none";

    const userName =
    document.getElementById("userName");

const suffix = document.createElement("span");
suffix.className = "name-suffix";
suffix.textContent = "さん";

userName.replaceChildren(
    document.createTextNode(name),
    suffix
);

    const animation =
        document.getElementById(
            "animation"
        );

    let count = 0;

    const maxSeat = memberList.length;

	let result = null;

/* =========================
   GASへ抽選リクエスト
   認証パスワード付き
========================= */

fetch(
     "https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec",
    {
        method: "POST",

        body: JSON.stringify({
            action: "draw",
            password: eventPassword,
            name: name
        })
    }
)
.then(r => r.json())
.then(data => {

    if (data.error) {

    alert(data.error);

        document.getElementById(
            "confirmCard"
        ).style.display = "flex";

        document.getElementById(
            "resultCard"
        ).style.display = "none";

        result = false;

        return;
    }

    result = data;

    document.getElementById(
        "confirmCard"
    ).style.display = "none";

    document.getElementById(
        "resultCard"
    ).style.display = "block";

});
	
/* ルーレット演出 */
    const timer =
        setInterval(()=>{

		if(result === false){

    clearInterval(timer);
    return;

}

        animation.textContent =
            Math.floor(
                Math.random()*maxSeat
            ) + 1;

        count++;

　　　　　

　　　　/* 抽選結果確定 */
　　　　　　if(count > 40 && result){

            clearInterval(timer);

            animation.style.display =
                "none";

          document.getElementById(
    			"seatNumber"
		).textContent =
    		result.seat;

		const seatNumber =
    		document.getElementById(
       			 "seatNumber"
   			 );

		const colorMap = {
   		 "赤":"#e53935",
         "青":"#1e88e5",
         "緑":"#43a047",
         "黄":"#fdd835",
         "紫":"#8e24aa"
};

seatNumber.style.color =
    colorMap[result.color];

		 
            document.getElementById(
                "seatResult"
            ).style.display =
                "block";
        }

    },80);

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

