
/* =========================
   設定値・共通変数
========================= */

const ADMIN_PASSWORD = "";

let memberList = [];
let selectedName = "";

/* 管理者モード */

window.onload = async () => {

    const isAdmin =
        location.search.includes("admin");

    if(isAdmin){

        const password = prompt(
            "管理者パスワード"
        );

        if(password !== ADMIN_PASSWORD){

            document.getElementById(
                "adminPanel"
            ).style.display = "none";

        }

    }else{

        document.getElementById(
            "adminPanel"
        ).style.display = "none";

    }

    const savedAssignments =
        localStorage.getItem(
            "seatAssignments"
        );

    const savedMembers =
        localStorage.getItem(
            "memberList"
        );

    if(savedAssignments){

        assignments =
            JSON.parse(savedAssignments);

    }

    if(savedMembers){

        memberList =
            JSON.parse(savedMembers);

    }
	try {

    const response =
        await fetch(
            "https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec"
        );

    memberList =
        await response.json();

} catch(error) {

    console.error(error);

}

};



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

                document.getElementById(
                    "confirmName"
                ).textContent =
                `${name}さん`;
                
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

    document.getElementById(
        "userName"
    ).textContent =
    `${name}さん`;

    const animation =
        document.getElementById(
            "animation"
        );

    let count = 0;

    const maxSeat = memberList.length;

	let result = null;

fetch(
    "https://script.google.com/macros/s/AKfycbyZX_Xxz0KwLL_hVVC3eO54lgs_KV5dS7xq8qMBL-Qaa51pdnWPij4zgHXI0-mBOx0p-Q/exec",
    {
        method:"POST",
        body:JSON.stringify({
            name:name
        })
    }
)
.then(r => r.json())
.then(data => {

    if(data.error){

        alert(
            `${name}さんは抽選済みです\n${data.seat}番席`
        );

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

