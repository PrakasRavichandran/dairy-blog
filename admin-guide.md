# Journal owner studio

The public site runs independently of ChatGPT. Register a separate GitHub OAuth App for the production diary URL, https://prakashstories.vercel.app. Homepage: the diary domain. Callback: `https://YOUR-DOMAIN/api/admin?action=callback`.

Production Vercel variables:
- DIARY_SITE_ORIGIN = actual HTTPS domain without trailing slash
- DIARY_GITHUB_CLIENT_ID
- DIARY_GITHUB_CLIENT_SECRET
- DIARY_SESSION_SECRET = independent random secret of at least 32 characters
- DIARY_GITHUB_TOKEN = fine-grained token scoped only to PrakasRavichandran/dairy-blog with Contents read/write and Metadata read

Redeploy. Only numeric GitHub ID 85834102 can obtain an admin session; cookies are signed, HttpOnly, Secure, and expire after eight hours. The admin API refuses unauthenticated access. Do not commit credentials. Hidden, archived and draft posts are excluded from Jekyll output, but are not private if the GitHub repo is public; old deployments and Git history may expose previously published content. Never store confidential material here.

Music, movie and presence use fixed public portfolio endpoints. Reading and latest photo use a dedicated read-only public portfolio endpoint, with manual fallbacks. No portfolio credentials are copied. Large raster photos are resized proportionally when supported; uploads are limited to 2 MB; existing SVG or HTTPS image URL can be selected as logo. Review revised diary entries before treating them as exact autobiographical records.
