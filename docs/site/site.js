const status = document.querySelector("#status");

for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard?.writeText) break;

  const command = document.getElementById(button.dataset.copy);
  let reset;

  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(command.textContent);
      button.textContent = "Copied";
      status.textContent = "Install command copied.";
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 2000);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(command);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Install command selected. Use your keyboard to copy it.";
    }
  });
}

for (const button of document.querySelectorAll("[data-demo]")) {
  const image = button.previousElementSibling.querySelector("img");
  const poster = image.getAttribute("src");
  const label = button.querySelector(".demo-action");

  button.hidden = false;
  button.addEventListener("click", () => {
    const playing = button.toggleAttribute("data-playing");
    image.src = playing ? button.dataset.demo : poster;
    label.textContent = playing ? "Stop demo" : "Play demo";
  });
}

async function updateRelease() {
  const version = document.querySelector("[data-version]");
  const links = [...document.querySelectorAll("[data-asset]")];
  const repository = "https://github.com/chaseungjoon/recom";
  const response = await fetch("https://api.github.com/repos/chaseungjoon/recom/releases/latest", {
    signal: AbortSignal.timeout(4500),
  });

  if (!response.ok) return;

  const release = await response.json();
  const tag = release.tag_name;
  if (tag === version.textContent || !/^v\d+\.\d+\.\d+$/.test(tag)) return;

  const assets = new Set(release.assets.map((asset) => asset.browser_download_url));
  const urls = links.map(({ dataset }) => {
    const filename = dataset.asset.startsWith("checksums")
      ? dataset.asset
      : `recom_${tag.slice(1)}_${dataset.asset}.tar.gz`;

    return `${repository}/releases/download/${tag}/${filename}`;
  });

  if (!urls.every((url) => assets.has(url))) return;

  links.forEach((link, index) => { link.href = urls[index]; });
  version.textContent = tag;
}

updateRelease().catch(() => {});
