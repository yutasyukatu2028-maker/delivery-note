
// HTMLの各要素を取得
const form = document.getElementById("deliveryForm");
const nameInput = document.getElementById("name");
const addressInput = document.getElementById("address");
const memoInput = document.getElementById("memo");
const searchInput = document.getElementById("search");
const deliveryList = document.getElementById("deliveryList");
const count = document.getElementById("count");
const saveButton = document.getElementById("saveButton");

// 保存済みのデータを読み込む
let deliveries = JSON.parse(
    localStorage.getItem("deliveries") || "[]"
);

let editingId = null;

// データを保存する
function saveData() {
    localStorage.setItem(
        "deliveries",
        JSON.stringify(deliveries)
    );
}

// 登録・編集処理
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const address = addressInput.value.trim();
    const memo = memoInput.value.trim();

    if (!name || !address) {
        alert("名前と住所を入力してください。");
        return;
    }

    if (editingId === null) {
        deliveries.push({
            id: Date.now(),
            name: name,
            address: address,
            memo: memo
        });
    } else {
        const index = deliveries.findIndex(
            item => item.id === editingId
        );

        if (index !== -1) {
            deliveries[index] = {
                id: editingId,
                name: name,
                address: address,
                memo: memo
            };
        }
    }

    saveData();
    form.reset();

    editingId = null;
    saveButton.textContent = "登録する";

    searchInput.value = "";
    renderDeliveries();
});

// 配達先一覧を表示する
function renderDeliveries() {
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = deliveries.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.address.toLowerCase().includes(keyword) ||
        item.memo.toLowerCase().includes(keyword)
    );

    deliveryList.replaceChildren();
    count.textContent = filtered.length + "件";

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = keyword
            ? "該当する配達先がありません"
            : "配達先が登録されていません";

        deliveryList.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "delivery-card";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const address = document.createElement("p");
        address.textContent = "住所：" + item.address;

        const memo = document.createElement("p");
        memo.textContent = "メモ：" + (item.memo || "なし");

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const mapButton = document.createElement("button");
        mapButton.className = "map-button";
        mapButton.textContent = "地図を開く";
        mapButton.onclick = () => openMap(item.address);

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "編集";
        editButton.onclick = () => editDelivery(item.id);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "削除";
        deleteButton.onclick = () => deleteDelivery(item.id);

        actions.append(mapButton, editButton, deleteButton);
        card.append(name, address, memo, actions);
        deliveryList.appendChild(card);
    });
}

// 検索機能
searchInput.addEventListener("input", renderDeliveries);

// 編集機能
function editDelivery(id) {
    const item = deliveries.find(item => item.id === id);

    if (!item) return;

    nameInput.value = item.name;
    addressInput.value = item.address;
    memoInput.value = item.memo;

    editingId = id;
    saveButton.textContent = "変更を保存する";

    form.scrollIntoView({
        behavior: "smooth"
    });
}

// 削除機能
function deleteDelivery(id) {
    if (!confirm("この配達先を削除しますか？")) {
        return;
    }

    deliveries = deliveries.filter(item => item.id !== id);

    if (editingId === id) {
        editingId = null;
        form.reset();
        saveButton.textContent = "登録する";
    }

    saveData();
    renderDeliveries();
}


// Googleマップとの連携
function openMap(address) {
    const query = encodeURIComponent(address);

    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        window.location.href =
            "comgooglemaps://?q=" + query;
    } else {
        window.open(
            "https://www.google.com/maps/search/?api=1&query=" + query,
            "_blank",
            "noopener,noreferrer"
        );
    }
}


// アプリ起動時に一覧を表示
renderDeliveries();
