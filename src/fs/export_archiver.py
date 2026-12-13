from pathlib import Path
import tarfile


def archive_csv_exports(export_dir: Path, archive_path: Path) -> int:
    root = export_dir.resolve()
    count = 0
    with tarfile.open(archive_path, "w:gz") as tar:
        for item in sorted(root.glob("*.csv")):
            resolved = item.resolve()
            if resolved.parent != root or not resolved.is_file():
                continue
            tar.add(resolved, arcname=resolved.name)
            count += 1
    return count
