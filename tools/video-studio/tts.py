import argparse
import asyncio
import sys


async def synthesize(text: str, voice: str, rate: str, output_path: str) -> None:
    try:
        import edge_tts
    except ImportError:
        print(
            "Chưa cài đặt thư viện edge-tts cho Python. Vui lòng chạy: python -m pip install --user edge-tts",
            file=sys.stderr,
        )
        sys.exit(2)

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(output_path)


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="Vietnamese AI TTS via edge-tts")
    parser.add_argument("--text", required=True, help="Narration text")
    parser.add_argument("--voice", default="vi-VN-HoaiMyNeural", help="Voice name")
    parser.add_argument("--rate", default="+0%", help="Speech rate percentage")
    parser.add_argument("--output", required=True, help="Output MP3 file path")
    args = parser.parse_args()

    cleaned_text = args.text.strip()
    if not cleaned_text:
        print("Lời thuyết minh không được để trống.", file=sys.stderr)
        sys.exit(3)

    try:
        asyncio.run(synthesize(cleaned_text, args.voice, args.rate, args.output))
        print("OK")
    except Exception as exc:
        print(f"Lỗi tạo giọng đọc AI (kiểm tra kết nối Internet hoặc dịch vụ edge-tts): {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
