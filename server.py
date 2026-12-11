"""Local launch command and WSGI entry point for 1inRussia."""

import sys

from inrussia.server import application, run_local


if __name__ == "__main__":
    sys.exit(run_local(int(sys.argv[1]) if len(sys.argv) > 1 else 8000))
