import { Client } from "@gradio/client";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    // 1. Konek ke Space
    const client = await Client.connect("happydeath-lab/judas-tts");

    // 2. Panggil fungsi tanpa nunggu payload yang berat
    // Kita cuma ambil objek yang mengandung URL
    const result = await client.predict("/generate_voice", { 
      text: text 
    }) as any;

    const audioUrl = result?.data?.[0]?.url;

    if (!audioUrl) {
      return Response.json({ audio: null }, { status: 500 });
    }

    // 3. KIRIM URL SAJA (Jangan kirim data audionya lewat server)
    // Ini bikin server lo cuma jadi "penunjuk jalan", bukan "pembawa barang"
    return Response.json({
      audio: audioUrl,
    }, {
      headers: {
        'Cache-Control': 'public, max-age=3600', // Browser disuruh nge-cache suaranya
      }
    });

  } catch (err) {
    console.error("TTS ERROR:", err);
    return Response.json({ audio: null }, { status: 500 });
  }
}