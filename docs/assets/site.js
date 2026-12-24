for (const command of document.querySelectorAll(".command")) {
  const button = document.createElement("button");
  const text = command.querySelector("code").textContent;
  button.type = "button";
  button.className = "copy";
  button.textContent = "Copy";
  button.setAttribute("aria-label", `Copy: ${text}`);
  button.addEventListener("click", async () => {
    let result = "Copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      getSelection().selectAllChildren(command.querySelector("code"));
      result = "Selected";
    }
    button.textContent = result;
    document.querySelector("#status").textContent = `${result}: ${text}`;
    setTimeout(() => { button.textContent = "Copy"; }, 1600);
  });
  command.append(button);
}

// Without JavaScript every formula stays visible, one after another.
const tablist = document.querySelector(".tabs");
const panels = [...document.querySelectorAll(".panel")];
const tabs = panels.map((panel) => {
  const tab = document.createElement("button");
  tab.type = "button";
  tab.id = `${panel.id}-tab`;
  tab.textContent = panel.dataset.label;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  tab.addEventListener("click", () => select(tab));
  return tab;
});

function select(active) {
  tabs.forEach((tab, i) => {
    const on = tab === active;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    panels[i].hidden = !on;
  });
}

tablist.setAttribute("role", "tablist");
tablist.setAttribute("aria-label", "Formula by ecosystem");
tablist.append(...tabs);
tablist.addEventListener("keydown", (event) => {
  const last = tabs.length - 1;
  const current = tabs.indexOf(document.activeElement);
  const next = {
    ArrowRight: current === last ? 0 : current + 1,
    ArrowLeft: current === 0 ? last : current - 1,
    Home: 0,
    End: last,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  select(tabs[next]);
  tabs[next].focus();
});
select(tabs[0]);
