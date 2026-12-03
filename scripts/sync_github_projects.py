#!/usr/bin/env python3
import json
import os
import re
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

OWNER = "gghhhyhhh"
EXCLUDED = {"portfolio-independant"}
OUTPUT = Path("static/data/github-projects.js")

TOKEN = os.environ.get("GITHUB_TOKEN", "")


def request(url, accept="application/vnd.github+json"):
    headers = {
        "Accept": accept,
        "User-Agent": "portfolio-github-sync",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"

    req = Request(url, headers=headers)
    with urlopen(req, timeout=25) as response:
        return response.read()


def api_json(url):
    return json.loads(request(url))


def read_readme(repo):
    branch = quote(repo.get("default_branch") or "main", safe="/")
    base = f"https://raw.githubusercontent.com/{OWNER}/{repo['name']}/{branch}/"

    for filename in ("README.md", "readme.md", "README"):
        try:
            return request(base + filename, "text/plain").decode("utf-8", "replace")
        except (HTTPError, URLError, TimeoutError):
            continue
    return ""


def clean_text(value):
    value = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", value)
    value = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", value)
    value = re.sub(r"`{1,3}", "", value)
    value = re.sub(r"<[^>]+>", "", value)
    value = re.sub(r"[*_>#]", "", value)
    return re.sub(r"\s+", " ", value).strip()


def readme_summary(readme):
    for line in readme.splitlines():
        line = line.strip()
        if not line or line.startswith(("#", "!", "<", "[![", "|")):
            continue
        text = clean_text(line)
        if len(text) >= 35:
            return text[:260]
    return ""


def readme_tasks(readme):
    tasks = []
    for line in readme.splitlines():
        match = re.match(r"^\s*[-*]\s+(.+)", line)
        if not match:
            continue
        item = clean_text(match.group(1))
        if len(item) >= 12 and item not in tasks:
            tasks.append(item[:220])
        if len(tasks) == 6:
            break
    return tasks


def categories(repo, description, readme):
    text = " ".join([
        description,
        readme[:5000],
        " ".join(repo.get("topics", [])),
        " ".join(repo.get("language") or []),
    ]).lower()

    result = []
    if any(word in text for word in ("web", "html", "css", "frontend", "interface")):
        result.append("web")
    if any(word in text for word in ("api", "http", "rest", "service")):
        result.append("api")
    if any(word in text for word in ("socket", "network", "system", "linux", "server")):
        result.append("systems")
    if any(word in text for word in ("algorithm", "sorting", "math", "solver", "tetris")):
        result.append("algorithms")
    result.append("personal")
    return " ".join(dict.fromkeys(result))


def main():
    repos = []
    page = 1

    while True:
        batch = api_json(
            f"https://api.github.com/users/{OWNER}/repos"
            f"?type=owner&per_page=100&page={page}"
        )
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1

    projects = []
    language_totals = {}

    for repo in repos:
        if repo.get("private") or repo["name"].lower() in EXCLUDED:
            continue

        name = repo["name"]
        print(f"Analyse : {name}")

        try:
            languages = api_json(
                f"https://api.github.com/repos/{OWNER}/{name}/languages"
            )
        except (HTTPError, URLError, TimeoutError, json.JSONDecodeError):
            languages = {}

        for language, size in languages.items():
            language_totals[language] = language_totals.get(language, 0) + size

        readme = read_readme(repo)
        description = (repo.get("description") or "").strip()
        summary = description or readme_summary(readme)
        if not summary:
            summary = f"Dépôt public GitHub : {name}."

        tags = sorted(languages, key=lambda item: languages[item], reverse=True)[:8]
        if not tags:
            tags = repo.get("topics", [])[:8]

        tasks = readme_tasks(readme)
        if not tasks:
            tasks = [
                "Explorer la structure du dépôt et ses principaux fichiers.",
                "Identifier les fonctionnalités réellement présentes dans le code.",
                "Consulter les instructions et les éventuels tests du projet.",
            ]

        projects.append({
            "slug": name,
            "title": name.replace("-", " ").replace("_", " ").title(),
            "summary": summary[:260],
            "tags": tags or ["GitHub"],
            "category": categories(repo, description, readme),
            "tasks": tasks,
            "learning": [
                "Analyser un dépôt existant et comprendre son organisation.",
                "Identifier le rôle des technologies utilisées dans le projet.",
                "Vérifier le fonctionnement à partir du code et des tests disponibles.",
            ],
            "note": (
                "Fiche générée automatiquement à partir des informations publiques "
                "du dépôt GitHub. Les tâches et apprentissages sont à vérifier "
                "avant de les présenter comme un bilan personnel."
            ),
        })

        time.sleep(0.15)

    payload = {
        "projects": projects,
        "languages": sorted(
            language_totals,
            key=lambda item: language_totals[item],
            reverse=True,
        ),
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        "window.PORTFOLIO_GITHUB_PROJECTS = "
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )

    print(f"\n{len(projects)} dépôts publics analysés.")
    print(f"{len(payload['languages'])} langages détectés.")
    print(f"Fichier généré : {OUTPUT}")


if __name__ == "__main__":
    main()
