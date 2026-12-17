import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Генератор креативов AdsLAB: концепции и тексты (Gemini Flash) и сцены вокруг рендера (Nano Banana).
// Доступ только у команды AdsLAB (таблица team_members). Ключ Google хранится в секрете GEMINI_API_KEY.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const IMG_MODEL = Deno.env.get("GEMINI_IMAGE_MODEL") || "gemini-nano-banana-3";
const TXT_MODEL = Deno.env.get("GEMINI_TEXT_MODEL") || "gemini-3.7-flash";
const API_VER = Deno.env.get("GEMINI_API_VERSION") || "v1beta";
const DAILY = Number(Deno.env.get("CREATIVE_DAILY_LIMIT") || 80);
const ASPECTS = ["1:1", "4:5", "9:16", "3:4", "2:3", "16:9"];
const SIZES = ["1K", "2K"];

const CLASS_GUIDE: Record<string, string> = {
  econ: "Эконом-класс. Акцент на выгоду. Посылы: «Квартира по цене аренды», «Идеальное жильё для старта», «Рассрочка — плати как за съёмное жильё», «Рассрочка без первого взноса». Визуал: светлый, контрастный, яркие акценты (голубой, оранжевый), простые чистые сцены, без излишеств.",
  comf: "Комфорт-класс. Акцент на уют, семью и инфраструктуру. Посылы: «Комфортная жизнь для вас и вашей семьи», «Развитая инфраструктура рядом», «Парковка, детская площадка, охраняемая территория», «Рядом парк». Визуал: тёплый свет, зелёные дворы, детские площадки, счастливые семьи, нейтральный уютный стиль.",
  biz: "Бизнес-класс. Акцент на престиж, статус и инвестиции. Посылы: «Жизнь в центре деловой активности», «Инвестиции в ликвидную недвижимость», «Статус. Престиж. Комфорт.», «Панорамные окна, закрытая территория, паркинг». Визуал: сдержанные глубокие тона (тёмно-синий, графит), металлические акценты, вечерний город, лобби, минимум деталей.",
  prem: "Премиум-класс. Акцент на роскошь и эксклюзивность. Посылы: «Живите в окружении роскоши», «Клубный дом для избранных», «Авторская архитектура», «Пентхаусы с видом на город». Визуал: чёрный, золото, глубокий коричневый, HDR-качество, мрамор, дерево, много воздуха, VIP-подача.",
};

async function gemini(model: string, key: string, body: unknown, timeoutMs = 110_000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  let r: Response;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/${API_VER}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    console.error(`[gemini] ${model} timeout/network`, String(e));
    throw Object.assign(new Error("Google не ответил за 2 минуты"), { code: "timeout", status: 504 });
  }
  clearTimeout(timer);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = d?.error?.message || `Google ответил ${r.status}`;
    const st = d?.error?.status || "";
    console.error(`[gemini] ${model} ${r.status} ${st}: ${msg.slice(0, 600)}`);
    const quotaZero = /limit:\s*0|free[_ ]tier|billing|prepay|credit|FAILED_PRECONDITION/i.test(msg);
    const code = r.status === 429 ? (quotaZero ? "billing" : "rate_limited")
      : r.status === 403 || r.status === 401 ? "key_invalid"
      : r.status === 404 ? "model_not_found"
      : r.status === 400 && quotaZero ? "billing" : "google_error";
    throw Object.assign(new Error(msg), { code, status: r.status });
  }
  return d;
}

const textOf = (d: any) =>
  (d?.candidates?.[0]?.content?.parts ?? []).filter((p: any) => p.text && !p.thought).map((p: any) => p.text).join("");

function imagePart(img: any) {
  if (!img || typeof img.data !== "string" || !/^image\/(jpeg|png|webp)$/.test(img.mime || "")) return null;
  if (img.data.length > 9_000_000) throw Object.assign(new Error("Рендер слишком большой"), { code: "too_large" });
  return { inline_data: { mime_type: img.mime, data: img.data } };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, error: "method" }, 405);

  // 1. Кто спрашивает: только вошедший сотрудник AdsLAB
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await db.auth.getUser(jwt);
  const user = auth?.user;
  if (!user) return json({ ok: false, error: "auth" }, 401);
  const { data: member } = await db.from("team_members").select("role").eq("user_id", user.id).maybeSingle();
  if (!member) return json({ ok: false, error: "forbidden" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  const key = (Deno.env.get("GEMINI_API_KEY") ?? "").trim();

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const usedToday = async () => {
    const { count } = await db.from("ai_usage").select("id", { count: "exact", head: true })
      .eq("user_id", user.id).eq("kind", "scene").eq("ok", true).gte("created_at", since);
    return count ?? 0;
  };
  const log = (kind: string, ok: boolean, size?: string) =>
    db.from("ai_usage").insert({ user_id: user.id, kind, model: kind === "scene" ? IMG_MODEL : TXT_MODEL, size: size ?? null, ok });

  try {
    if (body.action === "status") {
      return json({ ok: true, email: user.email, role: member.role, has_key: !!key, used: await usedToday(), limit: DAILY, image_model: IMG_MODEL, text_model: TXT_MODEL });
    }
    if (!key) return json({ ok: false, error: "no_key" }, 503);

    // 2. Концепции сцен и тексты под класс ЖК
    if (body.action === "concepts") {
      const cls = CLASS_GUIDE[body.cls] ? body.cls : "comf";
      const desc = String(body.desc ?? "").slice(0, 3000);
      const lang = String(body.lang ?? "русском").slice(0, 30);
      const n = Math.min(Math.max(Number(body.n) || 4, 2), 6);
      const parts: any[] = [{
        text: `Ты — арт-директор и копирайтер агентства, которое делает таргетированную рекламу (Instagram, Facebook) для застройщиков.
${CLASS_GUIDE[cls]}
К сообщению ${body.image ? "приложен рендер жилого комплекса" : "рендер не приложен"}.

Задача 1. Придумай ${n} разных креативных концепций рекламного визуала, в которых РЕАЛЬНОЕ здание с рендера остаётся без изменений, а меняется окружение и подача. Опирайся на приёмы сильной рекламы недвижимости: дом на «летающем острове» из земли и зелени, здание выходит за рамку, ЖК в арке над вечерним городом, семья идёт к дому, листья и облака на переднем плане, тёплый закат, вид сверху на двор, контраст дня и вечера, интерьер с панорамным окном и видом на этот ЖК. Каждая концепция должна подходить классу ЖК.
Для каждой: title (2–4 слова по-русски), idea (одно предложение по-русски, что увидит человек), scene (подробное описание сцены на английском для модели генерации изображений: окружение, свет, атмосфера, ракурс, где оставить чистое место под текст; без текста, букв и логотипов на картинке), text_zone (где оставить место под текст: "top", "bottom" или "left").

Задача 2. Напиши ${n} вариантов рекламного текста на ${lang} языке, каждый под свой угол (цена или выгода, рассрочка, локация, двор и инфраструктура, надёжность стройки, ограниченность). Цифры и факты (цены, сроки, проценты, адрес, площади) бери ТОЛЬКО из описания ниже, ничего не выдумывай; если цены нет, price пустой. headline до 38 символов, sub до 70, price вида «от 52 000 $» или пусто, badge до 20, facts — до 3 коротких фактов из описания (до 24 символов), cta до 18 символов. Без эмодзи и капслока.

Описание от таргетолога:
"""${desc}"""

Ответь только JSON: {"concepts":[{"title":"","idea":"","scene":"","text_zone":"top"}],"variants":[{"angle":"","headline":"","sub":"","price":"","badge":"","facts":[""],"cta":""}]}`,
      }];
      const ip = imagePart(body.image);
      if (ip) parts.push(ip);
      const d = await gemini(TXT_MODEL, key, {
        contents: [{ role: "user", parts }],
        generationConfig: { responseMimeType: "application/json", temperature: 1 },
      });
      await log("concepts", true);
      let out: any;
      try { out = JSON.parse(textOf(d).replace(/^```json\s*|```$/g, "")); } catch { throw Object.assign(new Error("Модель вернула неразборчивый ответ, попробуйте ещё раз"), { code: "bad_answer" }); }
      return json({ ok: true, concepts: out.concepts ?? [], variants: out.variants ?? [] });
    }

    // 3. Сцена вокруг рендера (Nano Banana)
    if (body.action === "scene") {
      const ip = imagePart(body.image);
      if (!ip) return json({ ok: false, error: "no_image" }, 400);
      if ((await usedToday()) >= DAILY) return json({ ok: false, error: "daily_limit", limit: DAILY }, 429);
      const aspect = ASPECTS.includes(body.aspect) ? body.aspect : "4:5";
      const size = SIZES.includes(body.size) ? body.size : "1K";
      const scene = String(body.scene ?? "").slice(0, 2500);
      const zone = ["top", "bottom", "left"].includes(body.text_zone) ? body.text_zone : "top";
      const prompt = `Create a premium real-estate advertising visual (aspect ratio ${aspect}) using the attached architectural render of a REAL residential complex.
STRICT RULES:
- Keep the building(s) from the render exactly as they are: same architecture, facade materials and colors, number of floors, windows, balconies and proportions. Do not redesign, add or remove floors, or change the building in any way. The building must stay clearly recognizable and be the hero of the image.
- Change only the surroundings, sky, lighting, camera framing, atmosphere and decorative elements as described below.
- Do NOT add any text, letters, numbers, logos, signs or watermarks anywhere.
- Leave a calm, uncluttered area at the ${zone} of the frame for headline text that will be added later.
- Photorealistic, high-end advertising quality, sharp details, natural lighting.
SCENE: ${scene}`;
      let d;
      try {
        d = await gemini(IMG_MODEL, key, {
          contents: [{ role: "user", parts: [{ text: prompt }, ip] }],
          generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: aspect, imageSize: size } },
        });
      } catch (e) {
        await log("scene", false, size);
        throw e;
      }
      const parts = (d?.candidates?.[0]?.content?.parts ?? []) as any[];
      const img = parts.filter((p) => !p.thought).map((p) => p.inlineData || p.inline_data).filter(Boolean).pop();
      if (!img?.data) {
        await log("scene", false, size);
        const reason = d?.candidates?.[0]?.finishReason || d?.promptFeedback?.blockReason || "";
        console.error(`[scene] no image, reason=${reason}`);
        return json({ ok: false, error: "no_image_returned", reason, text: textOf(d).slice(0, 300) }, 502);
      }
      await log("scene", true, size);
      return json({ ok: true, image: img.data, mime: img.mimeType || img.mime_type || "image/png", used: await usedToday(), limit: DAILY });
    }

    return json({ ok: false, error: "unknown_action" }, 400);
  } catch (e: any) {
    return json({ ok: false, error: e?.code || "error", message: String(e?.message || e).slice(0, 400) }, e?.status === 429 ? 429 : 502);
  }
});
