const tabs = JSON.parse(localStorage.getItem("tabs")) || []
let current = null
let selected = null

function save() {
    localStorage.setItem("tabs",JSON.stringify(tabs))
}

function getChatId() {
    return location.pathname.match(/^\/c\/([^/]+)/)?.[1] ?? null;
}

function updateCurrent() {
    current = tabs.findIndex(i=> i.id == getChatId())
    selected = current
    updateSelected()
}


//Tabs
const tabContainer = document.createElement("div");
tabContainer.className = "tab-container";

function updateSelected() {
    Array.from(tabContainer.children).forEach((el, i) => {
        el.classList.toggle("active", i === selected);
    });
}

function renderTabs() {
    tabContainer.replaceChildren()

    if (tabs.length==0) {
        tabContainer.textContent = "Add tab ALT+S"
    }

    tabs.forEach((item, i) => {
        const tab = document.createElement("div");
        tab.className = "tab";
        tab.textContent = item.name;

        tab.addEventListener("click", () => {
            selected = i;
            updateSelected();
            location.href = `https://chatgpt.com/c/${item.id}`
        });

        tab.addEventListener("auxclick",e=>{
            if (e.button === 1) {
                tabs.splice(i,1)
                save()
                renderTabs()
            }
        })

        tabContainer.appendChild(tab);
    });

    updateSelected();
}

renderTabs()

const observer = new MutationObserver(() => {
    const target = document.querySelector('[class*="@container/app-shell-header-toolbar"]');

    if (target && !target.contains(tabContainer)) {
        target.appendChild(tabContainer);
        updateCurrent()
    }

});

observer.observe(document.body, {
    childList: true,
    subtree: true
});

updateCurrent()


//Keybinds
let switching = false

document.addEventListener("keydown",e=>{
    if (e.ctrlKey) {
        if (e.key == "ArrowLeft") {
            e.preventDefault()
            if (tabs.length === 0) return
            if (selected === -1) {
                selected = tabs.length - 1
            } else
                selected = (((selected - 1) % tabs.length) + tabs.length) % tabs.length
            switching = true
            updateSelected()
        } else if (e.key == "ArrowRight") {
            e.preventDefault()
            if (tabs.length === 0) return
            selected = (((selected + 1) % tabs.length) + tabs.length) % tabs.length
            switching = true
            updateSelected()
        }
    } else if (e.altKey) {
        if (e.key == "s") {
            e.preventDefault()
            if (getChatId() == null) return
            if (tabs.some(i => i.id === getChatId())) return
            tabs.push({
                "name": document.title,
                "id": getChatId()
            })
            updateCurrent()
            save()
            renderTabs()
        } else if (e.key == "w") {
            e.preventDefault()
            if (current == -1) return
            tabs.splice(current, 1)
            save()
            renderTabs()
        }
    }
})

document.addEventListener("keyup",e=>{
    if (e.key == "Control" && switching) {
        switching = false
        if (selected == -1) return
        location.href = `https://chatgpt.com/c/${tabs[selected].id}`;
    }
})