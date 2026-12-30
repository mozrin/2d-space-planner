# Planner services

Compose runs the website and its Cloudflare connector on appnet. The connector reads a private token file at runtime. Each host runs one environment.

## Deploy after a merge

The protected branch push starts one GitHub job for the corresponding environment. It encrypts the tunnel credential for that host and retains the encrypted package for one day. The host checks for the latest successful run, verifies the commit and tunnel identity, builds the exact source locally and checks the public planner. No GitHub runner needs Docker access.

On a separate host for each branch, set up Docker Compose, Git, authenticated GitHub CLI, OpenSSL and Python 3.10 or later. Clone the repository and configure the private Laravel key in the checkout's `.env`. Use a host-specific certificate and private key in `~/.local/share/2d-space-planner/<branch>/host.pem` and `host.key`. Keep the key readable only by the service account. Set the GitHub environment variable `DEPLOY_CERT` to the PEM certificate and the environment secret `TUNNEL_TOKEN` to the matching tunnel credential.

Run `python3 .docker/deploy.py develop /absolute/path/to/checkout` from a user service with `XDG_RUNTIME_DIR` set. Use `main` only on the production host. A local timer can run the command every two minutes. The host retains the latest encrypted deployment for runtime recovery. The plaintext token lives only in the user's runtime directory. Restart the user service after a host reboot to restore it.

Check the workflow result, service journal and public URL after each deployment. To roll back, revert the affected change through a PR to the same branch. A fresh protected push delivers the reverted source.

by-dolly
