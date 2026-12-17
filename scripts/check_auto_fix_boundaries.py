#!/usr/bin/env python3
"""Compatibility wrapper (v12.1.68): the Auto-Fixer firewall now lives in portal/scripts/check_auto_fix_boundaries.py
(3 lanes). Same arguments, same exit code (1 = Lane 3 / CMD only)."""
import os
import runpy
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.argv[0] = os.path.join(HERE, "..", "portal", "scripts", "check_auto_fix_boundaries.py")
runpy.run_path(sys.argv[0], run_name="__main__")
