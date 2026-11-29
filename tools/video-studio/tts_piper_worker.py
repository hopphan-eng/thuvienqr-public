import argparse
import json
import os
import sys
import time
import wave


def rate_to_length_scale(rate_str: str) -> float:
    """Chuyển chuỗi tốc độ (+0%, -15%, +20%) sang length_scale của Piper."""
    try:
        cleaned = str(rate_str or "+0%").strip().replace("%", "")
        pct = float(cleaned)
        pct = max(-30.0, min(40.0, pct))
        # Tốc độ nhanh hơn (+20%) => length_scale nhỏ hơn (~0.83)
        return round(1.0 / (1.0 + pct / 100.0), 3)
    except Exception:
        return 1.0


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8")
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="Persistent Piper TTS worker (Vietnamese CPU)")
    parser.add_argument("--model", required=True, help="Absolute path to .onnx model file")
    args = parser.parse_args()

    model_path = os.path.abspath(args.model)
    if not os.path.isfile(model_path):
        print(
            json.dumps(
                {
                    "ready": False,
                    "error": f"Không tìm thấy tệp model Piper tại: {model_path}. (Hệ thống không tự tải model khi khởi chạy).",
                },
                ensure_ascii=False,
            ),
            flush=True,
        )
        sys.exit(2)

    try:
        from piper.voice import PiperVoice
    except ImportError:
        print(
            json.dumps(
                {
                    "ready": False,
                    "error": "Chưa cài đặt thư viện piper-tts cho Python.",
                },
                ensure_ascii=False,
            ),
            flush=True,
        )
        sys.exit(3)

    try:
        from piper.config import SynthesisConfig
    except Exception:
        SynthesisConfig = None

    t_load_start = time.perf_counter()
    try:
        voice = PiperVoice.load(model_path, use_cuda=False)
    except Exception as exc:
        print(
            json.dumps(
                {
                    "ready": False,
                    "error": f"Không thể nạp model Piper ({os.path.basename(model_path)}): {exc}",
                },
                ensure_ascii=False,
            ),
            flush=True,
        )
        sys.exit(4)

    load_ms = round((time.perf_counter() - t_load_start) * 1000)
    load_count = 1

    # Báo sẵn sàng 1 lần duy nhất sau khi nạp model vào RAM
    print(
        json.dumps(
            {
                "ready": True,
                "model": os.path.basename(model_path),
                "loadMs": load_ms,
                "loadCount": load_count,
            },
            ensure_ascii=False,
        ),
        flush=True,
    )

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue

        req_id = None
        try:
            payload = json.loads(line)
            req_id = payload.get("id")
            text = str(payload.get("text") or "").strip()
            output_wav = str(payload.get("outputWav") or "").strip()
            rate = str(payload.get("rate") or "+0%")

            if not text:
                raise ValueError("Lời thuyết minh không được để trống.")
            if not output_wav:
                raise ValueError("Thiếu đường dẫn tệp WAV đầu ra.")

            length_scale = rate_to_length_scale(rate)
            t0 = time.perf_counter()
            with wave.open(output_wav, "wb") as wf:
                if SynthesisConfig is not None:
                    syn_cfg = SynthesisConfig(length_scale=length_scale)
                    voice.synthesize_wav(text, wf, syn_config=syn_cfg)
                else:
                    voice.synthesize_wav(text, wf)
            synth_ms = round((time.perf_counter() - t0) * 1000)

            if not os.path.isfile(output_wav):
                raise RuntimeError("Piper không tạo được tệp WAV đầu ra.")

            wav_bytes = os.path.getsize(output_wav)
            if wav_bytes <= 44:
                try:
                    os.remove(output_wav)
                except OSError:
                    pass
                raise RuntimeError("Tệp WAV do Piper tạo ra bị rỗng.")

            with wave.open(output_wav, "rb") as wf:
                duration_sec = round(wf.getnframes() / float(wf.getframerate() or 22050), 2)

            print(
                json.dumps(
                    {
                        "id": req_id,
                        "ok": True,
                        "wavBytes": wav_bytes,
                        "durationSec": duration_sec,
                        "synthMs": synth_ms,
                        "loadCount": load_count,
                    },
                    ensure_ascii=False,
                ),
                flush=True,
            )
        except Exception as exc:
            print(
                json.dumps(
                    {
                        "id": req_id,
                        "ok": False,
                        "error": f"Lỗi tổng hợp giọng đọc Piper TTS: {exc}",
                        "loadCount": load_count,
                    },
                    ensure_ascii=False,
                ),
                flush=True,
            )


if __name__ == "__main__":
    main()
