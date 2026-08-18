#!/usr/bin/env python3
"""
push_to_github.py

Upload files from the current workspace to an existing GitHub repository
using the GitHub Contents API. This script does not require `git` to be
installed. It prompts for a Personal Access Token (PAT) locally (not sent
anywhere by me) and uploads text files. Binary files are skipped.

Usage:
  py push_to_github.py --repo owner/repo [--branch main]

You'll be prompted for a token; create one at https://github.com/settings/tokens
with the `repo` scope for private repos or no special scopes for public repos.
"""

from __future__ import annotations
import os
import sys
import json
import base64
import argparse
import getpass
import mimetypes
from urllib import request, parse, error


API_BASE = "https://api.github.com"


def api_get(url: str, token: str):
    req = request.Request(url, headers={"Authorization": f"token {token}", "User-Agent": "push-to-github-script"})
    try:
        with request.urlopen(req) as resp:
            return resp.read().decode("utf-8")
    except error.HTTPError as e:
        if e.code == 404:
            return None
        raise


def api_put(url: str, token: str, data: dict):
    body = json.dumps(data).encode("utf-8")
    req = request.Request(url, data=body, method="PUT", headers={
        "Authorization": f"token {token}",
        "User-Agent": "push-to-github-script",
        "Content-Type": "application/json",
    })
    with request.urlopen(req) as resp:
        return json.load(resp)


def is_text_file(path: str) -> bool:
    # Heuristic: try decode as utf-8
    try:
        with open(path, "rb") as f:
            content = f.read(4096)
        content.decode("utf-8")
        return True
    except Exception:
        return False


def gather_files(root: str) -> list[str]:
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        # skip .git and common virtual env folders
        parts = dirpath.split(os.sep)
        if ".git" in parts or "venv" in parts or "env" in parts or "node_modules" in parts:
            continue
        for fn in filenames:
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace("\\", "/")
            files.append(rel)
    return sorted(files)


def get_file_sha(owner: str, repo: str, path: str, branch: str, token: str):
    url = f"{API_BASE}/repos/{owner}/{repo}/contents/{parse.quote(path, safe='/')}?ref={parse.quote(branch)}"
    resp = api_get(url, token)
    if not resp:
        return None
    data = json.loads(resp)
    return data.get("sha")


def upload_file(owner: str, repo: str, path: str, content_bytes: bytes, branch: str, token: str, message: str):
    b64 = base64.b64encode(content_bytes).decode("utf-8")
    sha = get_file_sha(owner, repo, path, branch, token)
    url = f"{API_BASE}/repos/{owner}/{repo}/contents/{parse.quote(path, safe='/')}"
    payload = {
        "message": message,
        "content": b64,
        "branch": branch,
    }
    if sha:
        payload["sha"] = sha
    return api_put(url, token, payload)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", required=True, help="GitHub repo in form owner/repo")
    parser.add_argument("--branch", default="main", help="Branch to push to (default: main)")
    parser.add_argument("--root", default=".", help="Workspace root to upload (default: current folder)")
    parser.add_argument("--commit-prefix", default="Upload:", help="Prefix for commit messages")
    args = parser.parse_args()

    owner_repo = args.repo.strip().split("/")
    if len(owner_repo) != 2:
        print("--repo must be in the format owner/repo", file=sys.stderr)
        sys.exit(1)
    owner, repo = owner_repo

    token = getpass.getpass("Enter your GitHub Personal Access Token (input hidden): ")
    if not token:
        print("Token required", file=sys.stderr)
        sys.exit(1)

    root = os.path.abspath(args.root)
    print(f"Gathering files from: {root}")
    files = gather_files(root)
    if not files:
        print("No files found to upload.")
        return

    skipped = []
    uploaded = []
    for rel in files:
        # skip this script if present to avoid recursive upload issues
        if rel == os.path.basename(__file__):
            continue
        full = os.path.join(root, rel)
        if not is_text_file(full):
            skipped.append(rel)
            continue
        with open(full, "rb") as f:
            data = f.read()
        msg = f"{args.commit_prefix} {rel}"
        try:
            upload_file(owner, repo, rel, data, args.branch, token, msg)
            uploaded.append(rel)
            print(f"Uploaded: {rel}")
        except error.HTTPError as e:
            body = e.read().decode("utf-8") if hasattr(e, 'read') else ''
            print(f"Failed: {rel} -> {e.code} {e.reason} {body}")

    print("\nDone.")
    print(f"Uploaded: {len(uploaded)} files")
    if skipped:
        print(f"Skipped (binary or non-text): {len(skipped)} files")


if __name__ == '__main__':
    main()
