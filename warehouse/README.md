# Smart Warehouse

Lightweight frontend and static server for Smart Warehouse Operations.

## Prerequisites
- Python 3 installed (use the `py` launcher on Windows).

## Run locally
- Start the bundled static server (serves this folder at port 8080):

```powershell
py server.py
start http://localhost:8080/
```

- Alternative static serve on port 8000:

```powershell
py -m http.server 8000
start http://localhost:8000/
```

## Tests

```powershell
py test_suite.py
```

## Push to GitHub without `git`
This repo includes `push_to_github.py` which uploads text files using the
GitHub API (no `git` required). Usage:

```powershell
py push_to_github.py --repo <owner>/<repo> --branch main
```

You'll be prompted for a Personal Access Token (PAT). Create one at:
https://github.com/settings/tokens with the `repo` scope for private repos.

Security: do NOT share your PAT in chat or commit it to the repository.

## Notes
- Static files live in the project root; CSS in `css/`, JS in `js/`.
- To stop the server, press `Ctrl+C` in the terminal running `server.py`.
