// "/" → chuyển sang /vi hoặc /en: ưu tiên lựa chọn đã lưu khi bấm đổi ngôn ngữ, sau đó mới theo
// ngôn ngữ trình duyệt (static export không có middleware).
import { SITE_URL } from '@/lib/elements';
import { LOCALE_STORAGE_KEY } from '@/lib/locale-storage';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const script = `(function(){var l=(navigator.languages||[navigator.language||""]).join(",").toLowerCase();var s="";try{s=localStorage.getItem("${LOCALE_STORAGE_KEY}")||""}catch(e){}var t=s==="vi"||s==="en"?s:/(^|,)vi/.test(l)||!/(^|,)en/.test(l)?"vi":"en";location.replace("${BASE}/"+t+"/"+location.search+location.hash);})();`;

export default function RootRedirect() {
  return (
    <html lang="vi">
      <head>
        {/* Không noindex: gốc trỏ canonical về bản tiếng Việt để tín hiệu xếp hạng dồn về /vi/ */}
        <link rel="canonical" href={`${SITE_URL}/vi/`} />
        <link rel="alternate" hrefLang="vi" href={`${SITE_URL}/vi/`} />
        <link rel="alternate" hrefLang="en" href={`${SITE_URL}/en/`} />
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/vi/`} />
        <noscript>
          <meta httpEquiv="refresh" content={`0;url=${BASE}/vi/`} />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body>
        <noscript>
          <a href={`${BASE}/vi/`}>Tiếng Việt</a> · <a href={`${BASE}/en/`}>English</a>
        </noscript>
      </body>
    </html>
  );
}
