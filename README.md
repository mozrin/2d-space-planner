# 2D Space Planner

2D Space Planner is a project for arranging furniture in rooms from our farm and house layouts.

## Try the sample room

Open the [development planner](https://develop-2d-space-planner.mozrin.com/). Drag either bench or select it and use an arrow key to move it 5 cm. The coordinates measure the lower-left corner of each piece from the lower-left corner of the room.

The benches start 30 cm apart. Select the blue bench and press Left. The planner rejects the move and keeps the bench at X 260, Y 160. Press Right to move it to X 265, then use Undo and Redo. SVG and JSON download the final layout.

The sample is a synthetic 420 × 360 cm bedroom. The minimum clearances are 10 cm from walls and the door swing and 30 cm between pieces. The [measured-room check](https://github.com/mozrin/2d-space-planner/issues/2) is tracked separately.

## Run with Docker

Use one host per environment. Set these variables in an untracked `.env` file.

- `APP_URL` is the public HTTPS address for this host.
- `APP_KEY` is a private Laravel key. Generate one with `docker run --rm php:8.4.28-cli-bookworm php -r 'echo "base64:".base64_encode(random_bytes(32));'`.
- `TUNNEL_FILE` is the absolute path to a private file containing only the matching Cloudflare Tunnel token. Set `TUNNEL_UID` and `TUNNEL_GID` to the file owner's numeric IDs if they differ from 65532.

Run `docker compose up -d --build`. The connector routes requests to `http://2d-space-planner_website:8000` over appnet. The development and production hostnames use separate tunnels. For GitHub environments, store each token as `TUNNEL_TOKEN` and write it to the private token file on the corresponding host before starting Compose.

Run the geometry tests with `docker run --rm -v "$PWD:/app:ro" -w /app node:24-alpine npm test`.

[Project wiki](https://github.com/mozrin/2d-space-planner/wiki)

by-dolly
