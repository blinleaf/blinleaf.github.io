"""Render the two SpaVLA manuals as a static site.
Run python bin/build_spavla_docs.py ../SpaVLA with beautifulsoup4 and markdown-it-py installed.
"""
from pathlib import Path
import argparse
import base64
import html

from bs4 import BeautifulSoup
from markdown_it import MarkdownIt

SITE = Path(__file__).resolve().parents[1]
OUT = SITE / "spavla/docs/index.html"
PAGES = [
    ("home", "README", "Overview", "文档首页"),
    ("start", "TUTORIAL", "Quickstart", "快速上手"),
    ("model", "model/README", "Model setup", "模型配置"),
    ("graph", "scene_graph_pipeline/README", "4D scene graphs", "4D 场景图"),
    ("deps", "scene_graph_pipeline/patches/README", "GPU dependencies", "GPU 依赖"),
    ("qa", "annotation_pipeline/README", "Annotation & export", "标注与导出"),
    ("benchmark", "README", "SimplerEnv-Spatial", "SimplerEnv-Spatial"),
]
MENU = [
    ("home", "Overview", "文档首页"),
    ("start", "Quickstart", "快速上手"), ("start-downloads", "Downloads", "资源下载"),
    (None, "SpaVLA", "SpaVLA 模型"), ("model", "Installation", "安装与配置"),
    ("model-inference", "Inference", "模型推理"), ("model-training", "Fine-tuning", "模型微调"),
    (None, "Benchmark", "评测基准"),
    ("benchmark", "SimplerEnv-Spatial", "SimplerEnv-Spatial"),
    ("benchmark-policy", "Your policy", "接入自己的策略"),
    ("model-evaluation", "SpaVLA example", "SpaVLA 评测示例"),
    (None, "ManiSpatial-565K", "ManiSpatial-565K"),
    ("graph", "4D scene graphs", "4D 场景图"), ("deps", "GPU dependencies", "GPU 依赖"),
    ("qa", "Spatial QA", "空间问答标注"), ("qa-export", "LeRobot export", "LeRobot 导出"),
    (None, "Reference", "参考资料"),
    ("start-problems", "Troubleshooting", "常见问题"), ("files", "Reference files", "配套文件"),
]
ICONS = {
    "search": "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
    "menu": "M3 6h18M3 12h18M3 18h18",
    "list": "M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11",
    "down": "m6 9 6 6 6-6",
    "globe": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z",
}


def icon(key):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[key]}"/></svg>'


def landing(lang, intro, tasks):
    def tr(en, zh):
        return zh if lang == "zh" else en

    links = []
    for row in tasks.select("tbody tr"):
        title, command, description = row.select("td")
        link = title.find("a")
        path, _, anchor = link["href"].partition("#")
        page = "graph" if path.startswith("scene_graph_pipeline/") else "model"
        links.append(
            f'<div class="task"><a href="#{lang}-{page}-{anchor}">'
            f'<span>{html.escape(link.get_text())}</span>{html.escape(description.get_text())}</a>'
            f'<code>{html.escape(command.get_text())}</code></div>'
        )
    first = tr("First time here? ", "首次使用请先")
    setup = tr("Set up the files and environment", "准备文件和环境")
    suffix = tr(", then run a command from the project root.", "，然后在项目根目录运行对应命令。")
    return f"""
    <h1>{tr("SpaVLA Documentation", "SpaVLA 文档")}</h1>
    <p class="lead">{html.escape(intro)}</p>
    <h2 id="{lang}-home-guides">{tr("Run SpaVLA", "运行 SpaVLA")}</h2>
    <p>{first}<a href="#{lang}-start">{setup}</a>{suffix}</p>
    <div class="link-list">{"".join(links)}</div>
    <p class="sources continue">
      <a href="#{lang}-benchmark">{tr("Connect your own policy", "接入自己的策略")}</a>
      <a href="#{lang}-qa">{tr("Create spatial QA from scene graphs", "从场景图生成空间问答")}</a>
    </p>
    <h2 id="{lang}-home-downloads">{tr("Downloads", "下载")}</h2>
    <p class="sources">
    <a href="https://huggingface.co/binwang02/SpaVLA-6B" target="_blank" rel="noopener noreferrer">{tr("SpaVLA-6B weights", "SpaVLA-6B 权重")}</a>
    <a href="https://huggingface.co/datasets/binwang02/ManiSpatial-565K" target="_blank" rel="noopener noreferrer">{tr("ManiSpatial-565K dataset", "ManiSpatial-565K 数据集")}</a>
    <a href="https://github.com/blinleaf/SimplerEnv-Spatial" target="_blank" rel="noopener noreferrer">{tr("SimplerEnv-Spatial benchmark", "SimplerEnv-Spatial 评测基准")}</a>
    <a href="#{lang}-start-downloads">{tr("All files and paths", "全部文件与路径")}</a>
    </p>
    """


def render(root, benchmark):
    def resource_path(path):
        if path.is_relative_to(root):
            return path.relative_to(root).as_posix()
        return "SimplerEnv-Spatial/" + path.relative_to(benchmark).as_posix()

    md = MarkdownIt("commonmark", {"html": True}).enable("table")
    paths = { ((benchmark if slug == "benchmark" else root) / (name + ext)).resolve(): lang + "-" + slug
              for lang, ext in [("zh", ".zh-CN.md"), ("en", ".md")] for slug, name, *_ in PAGES }
    resources = {}
    chapters = []
    for src, slug in paths.items():
        lang, topic = slug.split("-", 1)
        doc = BeautifulSoup(md.render(src.read_text()), "html.parser")
        if topic == "home":
            intro = doc.find("h2").find_previous_sibling("p").get_text()
            overview = landing(lang, intro, doc.find("table"))
            for elem in list(doc.find_all(recursive=False)):
                if elem.name == "h2" and elem.find_next_sibling().name == 'pre':
                    break
                elem.decompose()
        else:
            first = doc.find("h1")
            while (row := first.find_next_sibling()) and row.name == "p" and ("English" in row.text or len(row.find_all("a")) >= 4):
                row.decompose()
            for el in doc.select("a[id]"):
                h = el.find_next(["h2", "h3"])
                h["id"] = slug + "-" + el["id"]
                el.decompose()
            for row in doc.select("p"):
                if not row.get_text(strip=True) and not row.find("img"):
                    row.decompose()
        for image in doc.select("img[src]"):
            path = (src.parent / image["src"]).resolve()
            if not path.is_relative_to(root) or path.suffix != ".png":
                raise ValueError(image["src"])
            image["src"] = "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode()
            if topic == "model" and image.find_previous("h2")["id"] == slug + "-inference":
                photo = image.parent
                instruction, response = photo.find_next_siblings("p", limit=2)
                figure = doc.new_tag("figure", attrs={"class": "prediction"})
                photo.replace_with(figure)
                zoom = doc.new_tag("button", type="button", attrs={
                    "class": "zoom", "aria-haspopup": "dialog",
                    "aria-label": "放大图片" if lang == "zh" else "Enlarge image",
                })
                image["width"], image["height"] = "320", "256"
                zoom.append(image.extract())
                figure.append(zoom)
                caption = doc.new_tag("figcaption")
                for line in (instruction, response):
                    label = line.find("strong")
                    if label and isinstance(label.next_sibling, str):
                        label.next_sibling.replace_with(label.next_sibling.lstrip())
                    caption.append(line.extract())
                figure.append(caption)
        for a in doc.select("a[href]"):
            url = a["href"]
            if url.startswith("https://blinleaf.github.io/spavla/docs/#"):
                a["href"] = "#" + url.split("#")[1]
                continue
            if url == "https://github.com/blinleaf/SimplerEnv-Spatial" and topic in ("start", "model"):
                a["href"] = "#" + lang + "-benchmark"
                continue
            if url.startswith("https://"):
                a["target"] = "_blank"
                a["rel"] = "noopener noreferrer"
                continue
            path, _, frag = url.partition("#")
            dest = (src.parent / path).resolve() if path else src
            if dest in paths:
                key = paths[dest] + ("-" + frag if frag else "")
            else:
                if not dest.is_file():
                    raise ValueError(url)
                key = lang + "-files-" + resources.setdefault(dest, resource_path(dest).replace("/", "-").replace(".", "-").lower())
            a["href"] = "#" + key
        for i, h in enumerate(doc.select("h2,h3")):
            if not h.get("id"):
                h["id"] = f"{slug}-part{i+1}"
        for table in doc.select("table"):
            table.wrap(doc.new_tag("div", attrs={"class": "table-wrap"}))
        if topic == "benchmark":
            repo = doc.new_tag("a", href="https://github.com/blinleaf/SimplerEnv-Spatial", target="_blank", rel="noopener")
            repo.string = "获取评测代码" if lang == "zh" else "Get the benchmark code"
            doc.find("p").append(" ")
            doc.find("p").append(repo)
        if topic in ("model", "graph", "qa"):
            first.string = dict(model=("SpaVLA model", "SpaVLA 模型"), graph=("4D scene graphs", "4D 场景图"), qa=("Spatial QA and LeRobot export", "空间问答与 LeRobot 导出"))[topic][lang == "zh"]
        if topic == "home":
            title = doc.find("h2").extract()
            body = (overview + f'<details class="background" id="{slug}-part1">'
                    f'<summary>{title.get_text()}</summary>{doc}</details>')
        else:
            body = str(doc)
        chapters.append(f'<article lang="{lang}" id="{slug}">{body}</article>')
    # The customized landing replaces the two Markdown link lists.
    resources[root/"LICENSE"] = "license"
    resources[root/"NOTICE"] = "notice"
    for lang in ("zh", "en"):
        files = "".join(
            f'<details id="{lang}-files-{key}"><summary>{html.escape(resource_path(path))}</summary>'
            f'<pre><code>{html.escape(path.read_text())}</code></pre></details>'
            for path, key in sorted(resources.items())
        )
        chapters.append(f'<article id="{lang}-files" lang="{lang}"><h1>{"配套文件" if lang=="zh" else "Reference files"}</h1>{files}</article>')
    return "".join(chapters)



def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("release", type=Path)
    parser.add_argument("--benchmark", type=Path, help="SimplerEnv-Spatial source directory")
    args = parser.parse_args()
    root = args.release.resolve()
    benchmark = args.benchmark or (root.parent / "SimplerEnv-Spatial")
    if not args.benchmark and root.name.endswith("-release"):
        benchmark = root.parent / "SimplerEnv-Spatial-release"
    body = render(root, benchmark.resolve())
    menu = []
    for lang in ("zh", "en"):
        name = "文档目录" if lang == "zh" else "Documentation"
        menu.append(f'<nav lang="{lang}" aria-label="{name}">')
        for key, en, zh in MENU:
            label = zh if lang == "zh" else en
            menu.append(f'<a href="#{lang}-{key}">{label}</a>' if key else '<hr>')
        menu.append("</nav>")
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SpaVLA Docs</title>
<meta name="description" content="Run and train SpaVLA, build metric scene graphs and prepare ManiSpatial data. SpaVLA 双语使用文档。">
<link rel="icon" href="../../assets/spavla/images/favicon.png">
<link rel="stylesheet" href="../../assets/spavla/docs/style.css">
<script defer src="../../assets/spavla/docs/app.js"></script>
</head>
<body>
<header><div class="bar">
<button class="mobile" aria-label="Menu" aria-expanded="false" aria-controls="sidebar">{icon("menu")}</button>
<a class="brand" href="#en-home">SpaVLA</a>
<button class="search" aria-label="Search" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k /">{icon("search")}<span data-en="Search docs" data-zh="搜索文档"></span><kbd>/</kbd></button>
<details class="outline" hidden>
<summary>{icon("list")}<span data-en="On this page" data-zh="本页目录"></span>{icon("down")}</summary>
<nav aria-label="On this page"></nav>
</details>
<div class="tools">
<a class="project" href="../" data-en="Project" data-zh="项目主页"></a>
<a class="github" title="GitHub" href="https://github.com/blinleaf/SpaVLA" target="_blank" rel="noopener">GitHub</a>
<a class="language" href="#zh-home">{icon("globe")}<span>中文</span></a>
</div></div></header>
<div class="shell"><aside id="sidebar">{"".join(menu)}</aside>
<button class="backdrop" tabindex="-1" aria-label="Close menu" hidden></button>
<main tabindex="-1">{body}</main></div>
<dialog class="finder" aria-label="Search">
<form method="dialog">{icon("search")}<input type="search" autofocus autocomplete="off" aria-label="Search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="matches"><button type="button">Esc</button></form>
<div class="results" id="matches" role="listbox"></div>
<p class="empty" role="status" hidden></p>
</dialog>
<dialog class="lightbox"><button><img alt=""></button></dialog>
<div class="notice" role="status"></div>
</body></html>
'''
    tree = BeautifulSoup(page, "html.parser")
    ids = [a["id"] for a in tree.select("[id]")]
    assert len(ids) == len(set(ids))
    for link in tree.select('a[href^="#"]'):
        assert link["href"][1:] in ids, link
    assert len(tree.select("article")) == 2 * (len(PAGES) + 1)
    for topic, *_ in PAGES:
        def blocks(language):
            chapter = tree.find("article", id=f"{language}-{topic}")
            return [(code.get("class"), code.get_text()) for code in chapter.select("pre code")]
        assert blocks("zh") == blocks("en"), topic
    for item in tree.select('article[lang="zh"] [id]'):
        assert "en-" + item["id"][3:] in ids, item["id"]
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(page)
    print("Wrote", OUT, len(ids), "anchors")


if __name__ == "__main__":
    main()
