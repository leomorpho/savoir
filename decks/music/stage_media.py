"""Copy only the referenced drill files from an existing Anki media library into the local build."""
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def required():
    names = {"_music_vexflow.js"}
    for path in (HERE / "concepts").glob("*/exercises.json"):
        for exercise in json.loads(path.read_text())["exercises"]:
            for field in ("audio", "answer_audio"):
                audio = exercise.get(field)
                if isinstance(audio, str):
                    names.add(audio)
                elif isinstance(audio, dict) and audio.get("instrument"):
                    instruments = ["piano", "nylon", "strings", "epiano", "organ"]
                    if audio["instrument"] != "random":
                        instruments = [audio["instrument"]]
                    for instrument in instruments:
                        for midi in range(36, 97, 3):
                            pitch = ("C", "Ds", "Fs", "A")[midi % 12 // 3]
                            names.add(f"_music_smp_{instrument}_{pitch}{midi // 12 - 1}.mp3")
    if any(Path(n).name != n or not n.startswith("_music_") for n in names):
        raise ValueError("Unexpected media name")
    return sorted(names)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("python3 decks/music/stage_media.py PATH_TO_COLLECTION_MEDIA")
    src = Path(sys.argv[1]).expanduser()
    dest = HERE.parents[1] / "build" / "music" / "media"
    names = required()
    missing = [n for n in names if not (src / n).is_file()]
    if missing:
        sys.exit(f"{len(missing)} missing media files, starting with {missing[:3]}")
    dest.mkdir(parents=True, exist_ok=True)
    for name in names:
        shutil.copyfile(src / name, dest / name)
    (dest.parent / "media.json").write_text(json.dumps(names))
    print(f"Staged {len(names)} files")
