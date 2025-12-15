import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, push, onValue, update, remove, get } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, updatePassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAVDQP8IGuIx7u5o7yRNU3VAQGV1C4vsY8",
    authDomain: "andy-todo-app-c7c04.firebaseapp.com",
    databaseURL: "https://andy-todo-app-c7c04-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "andy-todo-app-c7c04",
    storageBucket: "andy-todo-app-c7c04.firebasestorage.app",
    messagingSenderId: "54199336250",
    appId: "1:54199336250:web:9e03c4b570efd0ae4aa403"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const loginScreen = document.getElementById("loginScreen");
const mainApp = document.getElementById("mainApp");
const settingsPage = document.getElementById("settingsPage");
const loginBtn = document.getElementById("loginBtn");
const googleBtn = document.getElementById("googleBtn");
const emailAuthBtn = document.getElementById("emailAuthBtn");
const toggleAuthMode = document.getElementById("toggleAuthMode");
const emailInput = document.getElementById("emailInput");
const passInput = document.getElementById("passInput");
const authError = document.getElementById("authError");
const logoutBtn = document.getElementById("logoutBtn");
const logoutBtnSettings = document.getElementById("logoutBtnSettings");
const settingsBtn = document.getElementById("settingsBtn");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const userAvatar = document.getElementById("userAvatar");
const userName = document.getElementById("userName");
const todoList = document.getElementById("todoList");
const doneList = document.getElementById("doneList");
const addBtnDOM = document.getElementById("addBtn");
const settingName = document.getElementById("settingName");
const settingAvatar = document.getElementById("settingAvatar");
const settingNewPass = document.getElementById("settingNewPass");
const categoryEditor = document.getElementById("categoryEditor");
const contentArea = document.querySelector(".content-area");
const dots = document.querySelectorAll(".pagination-dots .dot");

let currentUser = null;
let tasksRef = null;
let settingsRef = null;
let isClosing = false;
let isRegisterMode = false;
let categoryConfig = null; 
let tempCategoryConfig = {};

const PRESET_COLORS = ["#4299e1", "#f56565", "#48bb78", "#9f7aea", "#ed8936", "#ed64a6", "#a0aec0", "#ecc94b"];
const starSVG = `<svg viewBox="0 0 24 24"><path d="M12,2 C12.9,2 13.6,2.6 13.9,3.4 L15.7,8.1 C15.8,8.4 16.1,8.6 16.4,8.6 L21.4,9.1 C22.3,9.2 22.9,10 22.6,10.8 L18.8,14.2 C18.6,14.4 18.5,14.8 18.5,15.1 L19.6,20 C19.8,20.9 18.9,21.6 18.1,21.2 L13.4,18.4 C13.1,18.2 12.7,18.2 12.4,18.4 L7.7,21.2 C6.9,21.7 6,21 6.2,20.1 L7.3,15.1 C7.3,14.8 7.2,14.4 7,14.2 L3.2,10.8 C2.5,10.1 2.9,9 3.8,8.9 L8.8,8.4 C9.1,8.4 9.4,8.2 9.5,7.9 L11.3,3.2 C11.6,2.5 12.2,2 12,2 Z"></path></svg>`;

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loginScreen.classList.add("hidden");
        mainApp.classList.add("active");
        userAvatar.src = user.photoURL || "https://ui-avatars.com/api/?name=" + (user.email || "U") + "&background=random";
        userName.innerText = user.displayName || user.email.split('@')[0];
        tasksRef = ref(db, 'tasks/' + user.uid);
        settingsRef = ref(db, 'settings/' + user.uid);
        loadUserSettings().then(() => { startListeningData(); });
    } else {
        currentUser = null;
        loginScreen.classList.remove("hidden");
        mainApp.classList.remove("active");
        todoList.innerHTML = "";
        doneList.innerHTML = "";
    }
});

contentArea.addEventListener("scroll", () => {
    const scrollLeft = contentArea.scrollLeft;
    const width = contentArea.offsetWidth;
    const index = Math.round(scrollLeft / width);
    dots.forEach(d => d.classList.remove("active"));
    if (dots[index]) dots[index].classList.add("active");
});

function loadUserSettings() {
    return get(settingsRef).then((snapshot) => {
        if (snapshot.exists() && snapshot.val().categories) {
            categoryConfig = snapshot.val().categories;
        } else {
            categoryConfig = {
                company: { text: "公司", color: "#4299e1" },
                housework: { text: "家事", color: "#f56565" },
                commerce: { text: "商會", color: "#48bb78" },
                personal: { text: "個人", color: "#9f7aea" }
            };
        }
    });
}

toggleAuthMode.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    authError.innerText = "";
    if (isRegisterMode) {
        emailAuthBtn.innerText = "註冊並登入";
        toggleAuthMode.innerText = "已有帳號？登入";
    } else {
        emailAuthBtn.innerText = "登入";
        toggleAuthMode.innerText = "註冊新帳號";
    }
});

emailAuthBtn.addEventListener("click", () => {
    const email = emailInput.value;
    const password = passInput.value;
    authError.innerText = "";
    if (!email || !password) { authError.innerText = "請輸入 Email 和密碼"; return; }
    if (isRegisterMode) {
        createUserWithEmailAndPassword(auth, email, password).catch(handleAuthError);
    } else {
        signInWithEmailAndPassword(auth, email, password).catch(handleAuthError);
    }
});

googleBtn.addEventListener("click", () => {
    signInWithPopup(auth, provider).catch(handleAuthError);
});

function handleAuthError(error) {
    console.error(error);
    authError.innerText = "操作失敗：" + error.message;
}

logoutBtn.addEventListener("click", () => signOut(auth));
logoutBtnSettings.addEventListener("click", () => {
    signOut(auth);
    settingsPage.classList.remove("active");
});

settingsBtn.addEventListener("click", () => {
    settingsPage.classList.remove("hidden");
    settingsPage.classList.add("active");
    if (currentUser) {
        settingName.value = currentUser.displayName || "";
        settingAvatar.value = currentUser.photoURL || "";
    }
    settingNewPass.value = "";
    if (!categoryConfig) {
        categoryConfig = {
            company: { text: "公司", color: "#4299e1" },
            housework: { text: "家事", color: "#f56565" },
            commerce: { text: "商會", color: "#48bb78" },
            personal: { text: "個人", color: "#9f7aea" }
        };
    }
    try {
        tempCategoryConfig = JSON.parse(JSON.stringify(categoryConfig));
        renderCategoryEditor();
    } catch (e) { console.error(e); }
});

closeSettingsBtn.addEventListener("click", () => {
    settingsPage.classList.remove("active");
    setTimeout(() => settingsPage.classList.add("hidden"), 300);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.color-trigger-container')) {
        document.querySelectorAll('.color-popup.show').forEach(popup => {
            popup.classList.remove('show');
        });
    }
});

function renderCategoryEditor() {
    categoryEditor.innerHTML = "";
    for (const [key, config] of Object.entries(tempCategoryConfig)) {
        const div = document.createElement("div");
        div.className = "cat-edit-row";
        const triggerContainer = document.createElement("div");
        triggerContainer.className = "color-trigger-container";
        const colorTrigger = document.createElement("div");
        colorTrigger.className = "color-trigger";
        colorTrigger.style.backgroundColor = config.color;
        const colorPopup = document.createElement("div");
        colorPopup.className = "color-popup";
        const swatchContainer = document.createElement("div");
        swatchContainer.className = "color-swatches-popup";
        PRESET_COLORS.forEach(color => {
            const swatch = document.createElement("div");
            swatch.className = "swatch";
            swatch.style.backgroundColor = color;
            if (config.color === color) swatch.classList.add("selected");
            swatch.onclick = (e) => {
                e.stopPropagation();
                tempCategoryConfig[key].color = color;
                colorTrigger.style.backgroundColor = color;
                colorPopup.classList.remove('show');
            };
            swatchContainer.appendChild(swatch);
        });
        const paletteContainer = document.createElement("label");
        paletteContainer.className = "palette-input-container";
        paletteContainer.innerHTML = `<span>自訂顏色：</span>`;
        const paletteInput = document.createElement("input");
        paletteInput.type = "color";
        paletteInput.value = config.color;
        paletteInput.onchange = (e) => {
             tempCategoryConfig[key].color = e.target.value;
             colorTrigger.style.backgroundColor = e.target.value;
             colorPopup.classList.remove('show');
        };
        paletteContainer.appendChild(paletteInput);
        colorPopup.appendChild(swatchContainer);
        colorPopup.appendChild(paletteContainer);
        triggerContainer.appendChild(colorTrigger);
        triggerContainer.appendChild(colorPopup);
        colorTrigger.onclick = (e) => {
            e.stopPropagation();
            document.querySelectorAll('.color-popup.show').forEach(p => p !== colorPopup && p.classList.remove('show'));
            colorPopup.classList.toggle('show');
        };
        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.className = "cat-name-input";
        nameInput.value = config.text;
        nameInput.oninput = (e) => { tempCategoryConfig[key].text = e.target.value; };
        const delBtn = document.createElement("button");
        delBtn.className = "del-cat-btn";
        delBtn.innerHTML = "✕";
        delBtn.onclick = () => {
            if (Object.keys(tempCategoryConfig).length <= 1) { alert("至少保留一個"); return; }
            delete tempCategoryConfig[key];
            renderCategoryEditor();
        };
        div.appendChild(triggerContainer);
        div.appendChild(nameInput);
        div.appendChild(delBtn);
        categoryEditor.appendChild(div);
    }
}

addCategoryBtn.addEventListener("click", () => {
    const newKey = "cat_" + Date.now();
    const randomColor = PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)];
    tempCategoryConfig[newKey] = { text: "新類別", color: randomColor };
    renderCategoryEditor();
});

saveSettingsBtn.addEventListener("click", () => {
    const newName = settingName.value;
    const newAvatar = settingAvatar.value;
    const newPass = settingNewPass.value;
    const promises = [];
    if (newName !== currentUser.displayName || newAvatar !== currentUser.photoURL) {
        promises.push(updateProfile(currentUser, { displayName: newName, photoURL: newAvatar }));
    }
    if (newPass) { promises.push(updatePassword(currentUser, newPass)); }
    promises.push(update(settingsRef, { categories: tempCategoryConfig }));
    Promise.all(promises).then(() => {
        alert("設定已儲存！");
        categoryConfig = tempCategoryConfig;
        userAvatar.src = newAvatar || "https://ui-avatars.com/api/?name=" + (currentUser.email || "U");
        userName.innerText = newName || currentUser.email.split('@')[0];
        closeSettingsBtn.click();
        startListeningData();
    }).catch((error) => { alert("儲存失敗：" + error.message); });
});

function startListeningData() {
    onValue(tasksRef, (snapshot) => {
        const data = snapshot.val();
        todoList.innerHTML = "";
        doneList.innerHTML = "";
        if (!data) { showInlineInput(); return; }
        const tasksArray = Object.entries(data).map(([key, value]) => { return { id: key, ...value }; });
        tasksArray.sort((a, b) => {
            const starA = a.isStar === true;
            const starB = b.isStar === true;
            return starB - starA;
        });
        tasksArray.forEach(task => { createListElement(task); });
    });
}

todoList.addEventListener("click", function(e) {
    if (e.target === todoList) { if (isClosing) return; showInlineInput(); }
});
addBtnDOM.addEventListener("click", () => { showInlineInput(); });

function closeAllActiveEdits() {
    document.querySelectorAll('.custom-select-container.open').forEach(el => {
        el.classList.remove('open');
        if (el._onCancel) el._onCancel();
    });
}
document.addEventListener("click", function(e) {
    document.querySelectorAll('.custom-select-container.open').forEach(el => {
        if (!el.contains(e.target)) {
            el.classList.remove('open');
            if (el._onCancel) el._onCancel();
        }
    });
});

function createCustomDropdown(initialCategory, onSelectCallback, cancelCallback, isTemporary = false) {
    const selectWrapper = document.createElement("div");
    selectWrapper.className = "custom-select-container";
    selectWrapper.onmousedown = function(e) { e.preventDefault(); };
    const trigger = document.createElement("div");
    trigger.className = "select-trigger";
    let currentVal = categoryConfig[initialCategory] ? initialCategory : Object.keys(categoryConfig)[0];
    function updateTrigger() {
        if (!categoryConfig[currentVal]) return;
        trigger.innerHTML = `<span>${categoryConfig[currentVal].text}</span><i class="arrow"></i>`;
        trigger.style.backgroundColor = categoryConfig[currentVal].color;
    }
    updateTrigger();
    const optionsList = document.createElement("div");
    optionsList.className = "select-options";
    for (const [key, config] of Object.entries(categoryConfig)) {
        const option = document.createElement("div");
        option.className = "custom-option";
        option.dataset.value = key; 
        option.innerHTML = `<span class="dot" style="background-color: ${config.color}"></span>${config.text}`;
        option.onclick = function(e) {
            e.stopPropagation(); 
            currentVal = key;
            updateTrigger(); 
            selectWrapper.classList.remove("open");
            if(onSelectCallback) onSelectCallback(key);
        };
        optionsList.appendChild(option);
    }
    selectWrapper.appendChild(trigger);
    selectWrapper.appendChild(optionsList);
    selectWrapper._onCancel = cancelCallback;
    trigger.onclick = function(e) {
        e.stopPropagation(); 
        if(!selectWrapper.classList.contains("open")) {
            closeAllActiveEdits();
            selectWrapper.classList.add("open");
        } else {
            selectWrapper.classList.remove("open");
            if (isTemporary && cancelCallback) { cancelCallback(); }
        }
    };
    return { element: selectWrapper, getCurrent: () => currentVal };
}

function showInlineInput() {
    const lastItem = todoList.lastElementChild;
    if (lastItem && lastItem.classList.contains("editing-row")) {
        const input = lastItem.querySelector("input");
        if(input) input.focus();
        return;
    }
    closeAllActiveEdits();
    const editItem = document.createElement("li");
    editItem.className = "editing-row";
    if (!categoryConfig) return;
    let currentCat = Object.keys(categoryConfig)[0];
    const dropdownObj = createCustomDropdown(currentCat, (val) => { currentCat = val; input.focus(); }, null, false); 
    const selectElement = dropdownObj.element;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "editable-input";
    input.placeholder = "在此輸入新任務";
    let isStar = false;
    const starBtn = document.createElement("div");
    starBtn.innerHTML = starSVG;
    starBtn.className = "star-btn";
    starBtn.onmousedown = function(e) { e.preventDefault(); };
    starBtn.onclick = function(e) {
        e.stopPropagation();
        isStar = !isStar;
        starBtn.className = isStar ? "star-btn active" : "star-btn";
        input.focus(); 
    };
    let isSubmitting = false;
    function submitTask() {
        if (isSubmitting) return; 
        isClosing = true;
        setTimeout(() => { isClosing = false; }, 200);
        const text = input.value;
        if (text.trim() !== "") {
            isSubmitting = true; 
            push(tasksRef, { text: text, done: false, category: currentCat, isStar: isStar });
            editItem.remove(); 
        } else {
            isSubmitting = true; 
            editItem.remove();
        }
    }
    input.addEventListener("blur", function(e) { submitTask(); });
    input.addEventListener("keyup", function(e) {
        if (e.isComposing) return;
        if (e.key === "Enter") submitTask();
        else if (e.key === "Escape") { selectElement.classList.remove("open"); editItem.remove(); }
    });
    editItem.appendChild(selectElement);
    editItem.appendChild(input);
    editItem.appendChild(starBtn); 
    todoList.appendChild(editItem);
    setTimeout(() => { input.focus(); todoList.scrollTop = todoList.scrollHeight; }, 10);
}

function createListElement(task) {
    const { id, text, done, category, isStar } = task;
    if (!categoryConfig) return;
    const validCategory = categoryConfig[category] ? category : Object.keys(categoryConfig)[0];
    const newItem = document.createElement("li");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.checked = done;
    checkbox.addEventListener("change", function() {
        update(ref(db, 'tasks/' + currentUser.uid + '/' + id), { done: checkbox.checked });
    });
    const badge = document.createElement("span");
    badge.className = "tag";
    badge.style.backgroundColor = categoryConfig[validCategory].color;
    badge.innerText = categoryConfig[validCategory].text;
    badge.onclick = function(e) {
        e.stopPropagation(); 
        if(done) return; 
        closeAllActiveEdits();
        const tempDropdownObj = createCustomDropdown(validCategory, (newVal) => { 
            update(ref(db, 'tasks/' + currentUser.uid + '/' + id), { category: newVal });
        }, () => { 
            if(newItem.contains(tempDropdownObj.element)) { newItem.replaceChild(badge, tempDropdownObj.element); }
        }, true);
        newItem.replaceChild(tempDropdownObj.element, badge);
        tempDropdownObj.element.classList.add("open");
    };
    const span = document.createElement("span");
    span.innerText = text;
    span.className = "task-text";
    span.onclick = function(e) {
        e.stopPropagation();
        if(done) return; 
        closeAllActiveEdits();
        const tempInput = document.createElement("input");
        tempInput.type = "text";
        tempInput.className = "editable-input";
        tempInput.value = span.innerText; 
        function finishEdit() {
            if (tempInput.value.trim() !== "") { update(ref(db, 'tasks/' + currentUser.uid + '/' + id), { text: tempInput.value }); }
        }
        tempInput.addEventListener("blur", finishEdit);
        tempInput.addEventListener("keyup", function(ev) {
            if (ev.isComposing) return;
            if (ev.key === "Enter") { finishEdit(); tempInput.blur(); }
            else if (ev.key === "Escape") newItem.replaceChild(span, tempInput);
        });
        newItem.replaceChild(tempInput, span);
        tempInput.focus();
    };
    const starBtn = document.createElement("div");
    starBtn.innerHTML = starSVG;
    starBtn.className = isStar ? "star-btn active" : "star-btn";
    starBtn.onclick = function(e) {
        e.stopPropagation();
        if(done) return; 
        update(ref(db, 'tasks/' + currentUser.uid + '/' + id), { isStar: !isStar });
    };
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "&times;";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = function() { remove(ref(db, 'tasks/' + currentUser.uid + '/' + id)); };
    newItem.append(checkbox, badge, span, starBtn, deleteBtn);
    if (done) { doneList.appendChild(newItem); } else { todoList.appendChild(newItem); }
}