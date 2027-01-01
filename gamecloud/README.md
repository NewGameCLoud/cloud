# GameCloud

Nối AI: điền MODEL_BASE_URL, MODEL_API_KEY, MODEL_NAME ở findhub-ai; deploy Worker; điền địa chỉ /api/chat vào CHAT_API trong web/js/app.js. Không đặt API key trong web.

| Thư mục | Chạy ở đâu |
|---|---|
| web/ | Cloudflare Pages |
| workers/ | Cloudflare Workers (API Gateway) |
| services/findhub-ai/ | Oracle VPS, deploy bằng Coolify |
| infra/ | Chạy thử bằng Docker Compose |

## Web
Chạy thử: `python -m http.server 5500 -d web` rồi mở http://localhost:5500
Cloudflare Pages: không cần lệnh build, thư mục output là `web`.

## Worker
    cd workers
    npm install
    npx wrangler login
    npx wrangler secret put INTERNAL_TOKEN
    npm run deploy

Sửa `[vars]` trong `wrangler.toml` trước khi deploy. Chạy local thì đặt `INTERNAL_TOKEN=...` trong `workers/.dev.vars`.

## findhub-ai (Coolify)
- Base Directory: `/services/findhub-ai`, kiểu build: Dockerfile, port: 8000
- Watch Paths: `services/findhub-ai/**` để sửa web không build lại AI
- Biến môi trường: xem `.env.example`. `INTERNAL_TOKEN` phải giống secret của Worker
  (tạo bằng `openssl rand -hex 32`)
- Gắn domain HTTPS rồi điền vào `AI_URL` của Worker

## Chưa có



test-grok-review
- Database Supabase (bảng, RLS): chờ file database
- Giao diện web chưa gọi Worker, dữ liệu vẫn là mẫu và lưu ở localStorage
