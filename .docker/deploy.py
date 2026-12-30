"""Apply the current protected branch's deployment on its own Docker host."""

import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time

REPO = "mozrin/2d-space-planner"
HOSTS = {
    "develop": "develop-2d-space-planner.mozrin.com",
    "main": "2d-space-planner.mozrin.com",
}
TUNNELS = {
    "develop": "10f5deab-33c3-457c-b029-39239259caf1",
    "main": "15181012-e7cb-4c8b-816a-65c24759c928",
}


def run(*args: str, cwd: Path | None = None) -> bytes:
    return subprocess.check_output(args, cwd=cwd, timeout=600)


def latest(branch: str) -> dict:
    """Only accept a successful push of the repository's deployment workflow."""
    endpoint = f"repos/{REPO}/actions/workflows/deploy.yaml/runs"
    query = f"?branch={branch}&event=push&per_page=1"
    runs = json.loads(run("gh", "api", endpoint + query))["workflow_runs"]
    if not runs or runs[0]["conclusion"] != "success":
        return {}
    return runs[0]


def credential(bundle: Path, root: Path, branch: str, sha: str) -> bytes:
    """Bind the authenticated payload to the intended branch and commit."""
    data = run("openssl", "cms", "-decrypt", "-binary", "-inform", "DER",
               "-in", str(bundle), "-recip", str(root / "host.pem"),
               "-inkey", str(root / "host.key"))
    target, revision, token = data.splitlines()
    if target.decode() != branch or revision.decode() != sha:
        raise ValueError("Wrong deployment revision")
    identity = json.loads(base64.b64decode(token, validate=True))
    if identity["t"] != TUNNELS[branch]:
        raise ValueError("Wrong tunnel for this environment")
    return token


def verify(url: str) -> None:
    """Wait for the public route and the actual planner document."""
    for attempt in range(12):
        try:
            page = run("curl", "--fail", "--silent", "--show-error", "--max-time", "5", url)
            if b'id="room"' in page:
                return
        except subprocess.CalledProcessError:
            pass
        time.sleep(5)
    raise RuntimeError("Planner did not respond at " + url)


def deploy(branch: str, source: Path) -> None:
    """Build in a separate directory, leaving the developer's checkout alone."""
    os.umask(0o077)
    root = Path.home() / ".local/share/2d-space-planner" / branch
    runtime = Path(os.environ["XDG_RUNTIME_DIR"]) / "2d-space-planner" / branch
    runtime.mkdir(parents=True, exist_ok=True)
    token_file = runtime / "tunnel"
    current = root / "current"
    previous = current.read_text().strip() if current.exists() else ""
    release = latest(branch)
    if not release:
        return
    sha = release["head_sha"]
    if sha == previous and token_file.exists():
        return
    with tempfile.TemporaryDirectory(dir=root) as staging:
        folder = Path(staging)
        bundle = folder / "deploy.cms"
        if sha == previous:
            bundle.write_bytes((root / "deploy.cms").read_bytes())
        else:
            run("gh", "run", "download", str(release["id"]), "-R", REPO,
                "-n", f"planner-{sha}", "-D", staging)
        token = credential(bundle, root, branch, sha)
        run("git", "fetch", "--quiet", "origin", branch, cwd=source)
        head = run("git", "rev-parse", "FETCH_HEAD", cwd=source).decode().strip()
        if head != sha:
            return
        run("git", "archive", "--format=tar", "-o", str(folder / "source.tar"),
            sha, cwd=source)
        # Preserve Git's readable source modes inside the private staging directory.
        run("tar", "--same-permissions", "-xf", "source.tar", cwd=folder)
        url = "https://" + HOSTS[branch]
        os.environ.update(APP_URL=url, TUNNEL_FILE=str(token_file),
                          TUNNEL_UID=str(os.getuid()), TUNNEL_GID=str(os.getgid()))
        compose = ["docker", "compose", "--env-file", str(source / ".env")]
        run(*compose, "build", "website", cwd=folder)
        if latest(branch).get("head_sha") != sha:
            return
        pending = runtime / "next"
        pending.write_bytes(token)
        pending.replace(token_file)
        run(*compose, "up", "-d", "--no-build", "--force-recreate", cwd=folder)
        verify(url)
        bundle.replace(root / "deploy.cms")
        current.write_text(sha)
        print(f"Deployed {branch} {sha} at {url}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("branch", choices=HOSTS)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    deploy(args.branch, args.source.resolve())
